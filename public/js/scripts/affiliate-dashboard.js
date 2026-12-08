(function () {
    const config = window.AFFILIATE_DASHBOARD || {};
    const i18n = config.i18n || {};

    const linkInput = document.getElementById('aff-link-input');
    const copyButton = document.getElementById('aff-link-copy');
    const shareButton = document.getElementById('aff-link-share');

    if (linkInput && copyButton) {
        const copyLabel = copyButton.querySelector('span');
        const defaultLabel = copyLabel.textContent;
        let resetTimer = null;

        linkInput.addEventListener('focus', () => linkInput.select());

        copyButton.addEventListener('click', async () => {
            let copied = false;
            try {
                await navigator.clipboard.writeText(linkInput.value);
                copied = true;
            } catch (error) {
                linkInput.focus();
                linkInput.select();
                try {
                    copied = document.execCommand('copy');
                } catch (fallbackError) {
                    copied = false;
                }
            }
            copyLabel.textContent = copied ? copyButton.dataset.copied : i18n.copyFailed;
            copyButton.classList.toggle('is-copied', copied);
            clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                copyLabel.textContent = defaultLabel;
                copyButton.classList.remove('is-copied');
            }, 2500);
        });

        if (shareButton && typeof navigator.share === 'function') {
            shareButton.hidden = false;
            shareButton.addEventListener('click', () => {
                navigator.share({ title: i18n.shareTitle, text: i18n.shareText, url: linkInput.value }).catch(() => {});
            });
        }
    }
})();
