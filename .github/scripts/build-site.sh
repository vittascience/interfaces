#!/usr/bin/env bash
# Builds the site read by the vitta-mobile apps: one manifest per entry of
# .github/mobile-apps.json, { <manifest folder>: <commit with the shared code of that app> }.
# A manifest moves to HEAD only if every interface of HEAD loads with that shared code.
# Otherwise it stays on the commit it is on now.
#
#   build-site.sh <output directory> <work directory, with playwright-core installed>
set -euo pipefail

site=$1
work=$2
scripts=$(cd "$(dirname "$0")" && pwd)
live=https://vittascience.github.io/interfaces

cp "$scripts/check-shared.mjs" "$work/"

# Assigned first so that an unreadable file stops the script instead of giving an empty site.
apps=$(node -p 'Object.entries(require("./.github/mobile-apps.json")).map((app) => app.join(" ")).join("\n")')

while read -r folder shared; do
	status=$(curl -sS --retry 3 -o "$work/live.json" -w '%{http_code}' "$live/$folder/index.json")
	case $status in
		200) current=$(node -p 'JSON.parse(fs.readFileSync(process.argv[1], "utf8")).commit' "$work/live.json") ;;
		404) current=$shared ;; # new app, nothing published yet
		*) echo "::error::$live/$folder/index.json: HTTP $status"; exit 1 ;;
	esac

	echo "== $folder: interfaces of HEAD with the shared code of $shared"
	git fetch -q --depth 1 origin "$shared" "$current"
	[ -d "$work/$shared" ] || git worktree add -q --detach "$work/$shared" "$shared"
	code=0
	node "$work/check-shared.mjs" "$work/$shared" "$PWD" || code=$?
	case $code in
		0) publish=HEAD ;;
		3) publish=$current
			echo "::warning::$folder stays on $current: the new interfaces do not work in that app (see the log)" ;;
		*) exit "$code" ;;
	esac
	python3 "$scripts/build-manifest.py" "$publish" "$site/$folder"
done <<< "$apps"
