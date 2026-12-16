const specificModals = {
	'modal-steami-firmware': {
		header: {
			icon: 'fas fa-microchip',
			title: 'modals.steamiFirmware.title'
		},
		optionalClass: {
			'modal': 'vitta-modal-warning',
			'content': ''
		},
		selector: '',
		content: `
			<div id="steami-firmware-modal-body">
				<p id="steami-firmware-message" class="mb-2"></p>
				<div id="steami-firmware-warning" class="alert alert-warning mb-2" role="alert">
					<i class="fas fa-exclamation-triangle me-1" aria-hidden="true"></i>
					<span data-i18n="modals.steamiFirmware.warning">${jsonPath('modals.steamiFirmware.warning')}</span>
				</div>
				<p id="steami-firmware-duration" class="small text-muted mb-2" data-i18n="modals.steamiFirmware.duration">
					${jsonPath('modals.steamiFirmware.duration')}
				</p>
				<p id="steami-firmware-no-webusb" class="alert alert-info mb-0" style="display: none;" data-i18n="modals.steamiFirmware.noWebUsb">
					${jsonPath('modals.steamiFirmware.noWebUsb')}
				</p>
			</div>
		`,
		footer: `
			<button type="button" id="steami-firmware-install-btn" class="btn v-btn" style="flex: 1;">
				<i class="fas fa-download me-1" aria-hidden="true"></i>
				<span id="steami-firmware-install-label" data-i18n="modals.steamiFirmware.buttons.install">${jsonPath('modals.steamiFirmware.buttons.install')}</span>
			</button>
			<button type="button" id="steami-firmware-download-btn" class="btn v-btn" style="flex: 1; display: none;">
				<i class="fas fa-file-download me-1" aria-hidden="true"></i>
				<span data-i18n="modals.steamiFirmware.buttons.download">${jsonPath('modals.steamiFirmware.buttons.download')}</span>
			</button>
			<button type="button" id="steami-firmware-continue-btn" class="btn v-btn-basic ms-1" style="flex: 1; display: none;" data-i18n="modals.steamiFirmware.buttons.later">
				${jsonPath('modals.steamiFirmware.buttons.later')}
			</button>
			<button type="button" id="steami-firmware-cancel-btn" class="btn v-btn-basic ms-1" style="flex: 1;" data-i18n="modals.steamiFirmware.buttons.cancel">
				${jsonPath('modals.steamiFirmware.buttons.cancel')}
			</button>
		`
	}
};
