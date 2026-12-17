// Loads every interface of one checkout with the shared code of another one, the way a
// released vitta-mobile app does (shared code frozen in the app, interfaces downloaded), and
// exits with 3 if an interface breaks there while it works with its own shared code. Any other
// non-zero code means that the check itself failed.
//
//   node check-shared.mjs <dir with the app's shared code> <dir with the interfaces> [slug...]
//
// Needs playwright-core and Chrome (both directories are full checkouts of this repo).
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const [appDir, newDir, ...only] = process.argv.slice(2);
const ORIGIN = 'http://localhost';
const SETTLE_MS = 5000;
const CONCURRENCY = 4;
const BLOCKLY_REQUIRE = /<\?php require [^>]*blocklyScripts\.html'; \?>/;

const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const stripPhp = (html) => html.replace(/<\?(php|=)[\s\S]*?\?>/g, '');
const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

function cut(html, part) {
	const start = html.indexOf(part);
	if (start < 0) throw new Error('cyberpi/index.html does not match its prodHead.html/prodBody.html');
	return [html.slice(0, start), html.slice(start + part.length)];
}

// The parts of a page that come from the shared code, taken from a built page (cyberpi's).
// Same assembly as vitta-mobile's buildIndexHtml().
function pageBuilder(dir) {
	const [beforeHead, afterHead] = cut(read(dir, 'cyberpi/index.html'), stripPhp(read(dir, 'openInterface/cyberpi/prodHead.html')));
	const [bodyStart, bodyEnd = ''] = read(dir, 'openInterface/cyberpi/prodBody.html').split(BLOCKLY_REQUIRE).map(stripPhp);
	const [beforeBody, rest] = cut(afterHead, bodyStart);
	const [blocklyScripts, afterBody] = bodyEnd ? cut(rest, bodyEnd) : ['', rest];
	return (slug) =>
		beforeHead +
		stripPhp(read(newDir, `openInterface/${slug}/prodHead.html`)) +
		beforeBody +
		stripPhp(read(newDir, `openInterface/${slug}/prodBody.html`).replace(BLOCKLY_REQUIRE, () => blocklyScripts)) +
		afterBody;
}

async function load(browser, slug, sharedDir, buildPage) {
	const context = await browser.newContext();
	const errors = new Set();
	await context.route('**/*', (route) => {
		const url = new URL(route.request().url());
		if (url.origin !== ORIGIN) return route.abort();
		const rel = path.posix.normalize(decodeURIComponent(url.pathname)).slice(1);
		if (rel === `${slug}/`) return route.fulfill({ contentType: 'text/html', body: buildPage(slug) });
		const file = path.join(rel.startsWith(`openInterface/${slug}/`) ? newDir : sharedDir, rel);
		return isFile(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
	});
	const page = await context.newPage();
	page.on('pageerror', (error) => errors.add(error.message));
	page.on('console', (message) => {
		if (message.type() === 'error' && message.text().includes('failed to load:')) errors.add(message.text());
	});
	await page.goto(`${ORIGIN}/${slug}/`, { waitUntil: 'load', timeout: 90_000 }).catch((error) => errors.add(error.message.split('\n')[0]));
	await page.waitForTimeout(SETTLE_MS);
	if (!(await page.locator('.blocklyWorkspace').count())) errors.add('no Blockly workspace');
	await context.close();
	return errors;
}

const slugs = fs
	.readdirSync(path.join(newDir, 'openInterface'))
	.filter((slug) => isFile(path.join(newDir, 'openInterface', slug, 'prodHead.html')) && isFile(path.join(newDir, 'openInterface', slug, 'prodBody.html')))
	.filter((slug) => !only.length || only.includes(slug));
if (!slugs.length) throw new Error('no interface to check');

const appPage = pageBuilder(appDir);
const ownPage = pageBuilder(newDir);
const browser = await chromium.launch({ channel: process.env.CHROME_PATH ? undefined : 'chrome', executablePath: process.env.CHROME_PATH });
const broken = [];
const queue = [...slugs];
await Promise.all(
	Array.from({ length: CONCURRENCY }, async () => {
		for (let slug = queue.shift(); slug; slug = queue.shift()) {
			const own = await load(browser, slug, newDir, ownPage);
			const newErrors = async () => [...(await load(browser, slug, appDir, appPage))].filter((error) => !own.has(error));
			// Twice before calling it broken: a slow page must not hold back an update.
			const app = (await newErrors()).length ? await newErrors() : [];
			if (app.length) broken.push(slug);
			console.log(`${app.length ? '✗' : '✓'} ${slug}${app.map((error) => `\n    ${error}`).join('')}${own.size ? `\n    (already there with its own shared code: ${[...own].join(' | ')})` : ''}`);
		}
	}),
);
await browser.close();
if (broken.length) {
	console.log(`Broken with this app's shared code: ${broken.sort().join(', ')}`);
	process.exit(3);
}
