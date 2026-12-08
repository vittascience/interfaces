(function () {
    const config = window.AFFILIATE || {};
    const i18n = config.i18n || {};
    const modalEl = document.getElementById('aff-apply-modal');
    const form = document.getElementById('aff-apply-form');
    let modal = null;

    function openModal() {
        if (!modalEl || typeof bootstrap === 'undefined') return;
        modal = modal || new bootstrap.Modal(modalEl);
        modal.show();
    }

    document.querySelectorAll('[data-aff-open]').forEach((button) => button.addEventListener('click', openModal));
    document.querySelectorAll('[data-aff-login]').forEach((button) => button.addEventListener('click', () => {
        const target = '/affiliate?join=1';
        if (typeof displayLogin === 'function') {
            displayLogin(target);
        } else {
            window.location = '/login?redirect=' + encodeURIComponent(target);
        }
    }));
    document.querySelectorAll('[data-aff-reload]').forEach((button) => button.addEventListener('click', () => {
        window.location = '/affiliate';
    }));

    if (window.location.hash === '#aff-terms') {
        const terms = document.querySelector('#aff-terms details');
        if (terms) {
            terms.open = true;
            window.addEventListener('load', () => terms.scrollIntoView(), { once: true });
        }
    }

    if (!form) return;

    if (config.autoOpen) {
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '/affiliate');
        }
        openModal();
    }

    const siretInput = document.getElementById('aff-siret');
    const siretHelp = document.getElementById('aff-siret-help');
    const countrySelect = document.getElementById('aff-country');
    const usesSiret = () => i18n.siretCountries.includes(countrySelect.value);
    const siretHelpDefault = () => (usesSiret() ? siretHelp.dataset.siret : siretHelp.dataset.other);
    const errorBox = document.getElementById('aff-form-error');
    const submitButton = document.getElementById('aff-apply-submit');
    let lastSiretLookup = '';

    function setSiretHelp(text, tone) {
        siretHelp.textContent = text;
        siretHelp.classList.toggle('is-ok', tone === 'ok');
        siretHelp.classList.toggle('is-warning', tone === 'warning');
    }

    function siretChecksumValid(siret) {
        if (!/^\d{14}$/.test(siret)) return false;
        if (siret.startsWith('356000000')) {
            return siret.split('').reduce((sum, digit) => sum + Number(digit), 0) % 5 === 0;
        }
        let sum = 0;
        siret.split('').reverse().forEach((digit, index) => {
            let value = Number(digit) * (index % 2 === 1 ? 2 : 1);
            if (value > 9) value -= 9;
            sum += value;
        });
        return sum % 10 === 0;
    }

    function fillIfEmpty(name, value) {
        const field = form.elements[name];
        if (field && value && field.value.trim() === '') {
            field.value = value;
        }
    }

    async function lookupSiret() {
        const siret = siretInput.value.replace(/\s+/g, '');
        if (!usesSiret() || siret.length !== 14) {
            setSiretHelp(siretHelpDefault(), null);
            return;
        }
        if (!siretChecksumValid(siret)) {
            setSiretHelp(i18n.errors.siret_invalid, 'warning');
            return;
        }
        if (siret === lastSiretLookup) return;
        lastSiretLookup = siret;
        setSiretHelp(i18n.siret.searching, null);
        try {
            const response = await fetch('https://recherche-entreprises.api.gouv.fr/search?q=' + siret + '&page=1&per_page=1');
            if (!response.ok) throw new Error(String(response.status));
            const data = await response.json();
            const company = (data.results || [])[0];
            const establishment = company && (company.matching_etablissements || []).find((item) => item.siret === siret);
            if (!company || !establishment) {
                setSiretHelp(i18n.siret.notFound, 'warning');
                return;
            }
            const suffix = ' ' + (establishment.code_postal || '') + ' ' + (establishment.libelle_commune || '');
            const fullAddress = establishment.adresse || '';
            const street = fullAddress.endsWith(suffix) ? fullAddress.slice(0, -suffix.length) : fullAddress;
            fillIfEmpty('company_name', company.nom_raison_sociale || company.nom_complet);
            fillIfEmpty('street', street.trim());
            fillIfEmpty('zipcode', establishment.code_postal);
            fillIfEmpty('city', establishment.libelle_commune);
            if (establishment.etat_administratif === 'F') {
                setSiretHelp(i18n.siret.closed, 'warning');
            } else {
                setSiretHelp(i18n.siret.found.replace('{{name}}', company.nom_complet || company.nom_raison_sociale || ''), 'ok');
            }
        } catch (error) {
            lastSiretLookup = '';
            setSiretHelp(i18n.siret.unavailable, 'warning');
        }
    }

    siretInput.addEventListener('input', () => {
        if (siretInput.value.replace(/\s+/g, '').length === 14) lookupSiret();
    });
    siretInput.addEventListener('blur', lookupSiret);
    countrySelect.addEventListener('change', () => {
        siretInput.inputMode = usesSiret() ? 'numeric' : 'text';
        lastSiretLookup = '';
        lookupSiret();
    });

    function clearErrors() {
        errorBox.hidden = true;
        errorBox.textContent = '';
        form.querySelectorAll('.is-invalid').forEach((field) => {
            field.classList.remove('is-invalid');
            field.removeAttribute('aria-invalid');
        });
        form.querySelectorAll('.invalid-feedback[data-aff-error]').forEach((node) => node.remove());
    }

    function showFieldError(name, code) {
        const field = form.elements[name];
        if (!field || field.type === 'hidden') return false;
        const message = name === 'terms' ? i18n.errors.terms : (name === 'siret' && code === 'invalid' ? i18n.errors.siret_invalid : (i18n.errors[code] || i18n.errors.invalid));
        field.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        const feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        feedback.dataset.affError = '1';
        feedback.textContent = message;
        field.parentElement.appendChild(feedback);
        return true;
    }

    function showErrors(errors) {
        let firstField = null;
        Object.keys(errors).forEach((name) => {
            if (name === 'form') return;
            if (showFieldError(name, errors[name]) && !firstField) {
                firstField = form.elements[name];
            }
        });
        const formCode = errors.form;
        errorBox.textContent = formCode ? (i18n.errors[formCode] || i18n.errors.server) : i18n.errors.fields;
        errorBox.hidden = false;
        if (firstField) {
            firstField.focus();
        } else {
            errorBox.scrollIntoView({ block: 'nearest' });
        }
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearErrors();
        const fields = {};
        Array.from(form.elements).forEach((field) => {
            if (!field.name) return;
            fields[field.name] = field.type === 'checkbox' ? field.checked : field.value;
        });
        const submitLabel = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = i18n.sending;
        try {
            const response = await fetch('/services/post/postAffiliate.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ action: 'apply', csrf_token: config.csrf, fields: fields }),
            });
            const data = await response.json().catch(() => ({}));
            if (response.ok && data.success) {
                form.hidden = true;
                document.getElementById('aff-apply-done').hidden = false;
                modalEl.addEventListener('hidden.bs.modal', () => { window.location = '/affiliate'; }, { once: true });
                return;
            }
            showErrors(data.errors || { form: 'server' });
        } catch (error) {
            showErrors({ form: 'server' });
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = submitLabel;
        }
    });
})();
