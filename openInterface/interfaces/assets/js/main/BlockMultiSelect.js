'use strict';

/**
 * @fileoverview Selection of several blocks of the workspace, to delete, copy or duplicate them together.
 * - mouse: Shift + click on the blocks, or Shift + drag to draw a selection box;
 * - mouse and touch screens: "Multiple selection" in the context menu of a block, then a click on a block adds it or
 *   removes it, a drag draws a selection box, and a click on an empty place of the workspace ends it;
 * - keyboard: Shift + Enter on the focused block.
 * The selection is a set of block ids apart from the block selected by Blockly (its focus). Moving several blocks
 * together is not supported: a drag without Shift clears the selection.
 */
const BlockMultiSelect = {
    PASTER: 'vittaBlocks',
    SELECTED_CLASS: 'vittaMultiSelected',
    DRAG_RADIUS: 6, // pixels before a click becomes a selection box
    PASTE_OFFSET: 30,
    BAR_MIN_WIDTH: 160,
    workspace: null,
    _ids: new Set(),
    _gesture: null,
    _bar: null,
    _isActive: false, // selection mode opened from the context menu

    /**
     * Translate a key of code.multiSelect.
     * @param {string} key
     * @param {Object} [params]
     * @returns {string}
     */
    t(key, params) {
        return typeof i18next !== 'undefined' ? i18next.t('code.multiSelect.' + key, params) : key;
    },

    /**
     * @param {Blockly.WorkspaceSvg} workspace
     */
    init(workspace) {
        const isFirst = !this.workspace;
        this.workspace = workspace;
        this._isActive = false;
        this._createBar();
        // capture: before Blockly starts a gesture
        workspace.getInjectionDiv().addEventListener('pointerdown', (event) => this._onPointerDown(event), true);
        workspace.addChangeListener((event) => {
            if (event.type === Blockly.Events.BLOCK_DELETE && this._ids.size) this._setIds(this._ids);
        });
        if (!isFirst) return;
        // the action bar lets the pointer through while Shift is held, to select the blocks under it
        for (const type of ['keydown', 'keyup', 'blur']) {
            window.addEventListener(type, event => this._bar.classList.toggle('vittaMultiSelectBar-through', !!event.shiftKey), true);
        }
        Blockly.clipboard.registry.register(this.PASTER, { paste: (data, target, coordinate) => this._paste(data, coordinate) });
        this._registerShortcuts();
        this._wrapContextMenu();
        Blockly.ContextMenuRegistry.registry.register({
            id: 'vittaMultiSelect',
            scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
            weight: -9, // after "Description"
            displayText: () => this.t('start'),
            preconditionFn: scope => scope.block.workspace === this.workspace && !this.workspace.isReadOnly() && !this._isActive ? 'enabled' : 'hidden',
            callback: (scope) => {
                let block = scope.block;
                while (block.isShadow()) block = block.getParent();
                this._isActive = true;
                this._setIds(this.isSelectable(block) ? [...this._ids, block.id] : this._ids);
                this._announce('selected', this._ids.size);
            }
        });
        // also from the workspace, without any block selected
        Blockly.ContextMenuRegistry.registry.register({
            id: 'vittaMultiSelectWorkspace',
            scopeType: Blockly.ContextMenuRegistry.ScopeType.WORKSPACE,
            weight: -9,
            displayText: () => this.t('start'),
            preconditionFn: scope => scope.workspace === this.workspace && !this.workspace.isReadOnly() && !this._isActive ? 'enabled' : 'hidden',
            callback: () => {
                this._isActive = true;
                this._setIds(this._ids);
            }
        });
    },

    /**
     * Get the selected blocks, in the order of the program (without those locked since by another user of the project).
     * @returns {Array<Blockly.BlockSvg>}
     */
    getBlocks() {
        return this._ids.size ? this.workspace.getAllBlocks(true).filter(block => this._ids.has(block.id) && this.isSelectable(block)) : [];
    },

    /**
     * Get the selected blocks without those inside another selected block (deleted or copied with it).
     * @returns {Array<Blockly.BlockSvg>}
     */
    getRoots() {
        return this.getBlocks().filter((block) => {
            for (let parent = block.getSurroundParent(); parent; parent = parent.getSurroundParent()) {
                if (this._ids.has(parent.id)) return false;
            }
            return true;
        });
    },

    /**
     * Whether a block can be selected: neither the start blocks, nor any block of a read-only workspace.
     * @param {Blockly.BlockSvg} block
     * @returns {boolean}
     */
    isSelectable(block) {
        return block.isDeletable() && block.isMovable();
    },

    /**
     * Clear the selection and end the selection mode.
     */
    clear() {
        if (!this._ids.size && !this._isActive) return;
        this._isActive = false;
        this._setIds([]);
    },

    /**
     * Add a block to the selection, or remove it.
     * @param {Blockly.BlockSvg} block
     */
    toggle(block) {
        if (!this.isSelectable(block)) {
            this.workspace.getAudioManager().playErrorBeep();
            return;
        }
        const ids = new Set(this._ids);
        if (!ids.delete(block.id)) ids.add(block.id);
        this._setIds(ids);
        this._announce('selected', this._ids.size);
    },

    /**
     * Delete the selected blocks: the blocks under them are connected again, as when a single block is deleted.
     */
    deleteBlocks() {
        const count = this.getBlocks().length;
        this.workspace.hideChaff();
        this._group(() => {
            for (const block of this.getRoots()) {
                if (!block.isDeadOrDying()) block.dispose(!block.outputConnection);
            }
        });
        this.clear();
        this.workspace.getAudioManager().play('delete');
        Blockly.getFocusManager().focusNode(this.workspace);
        this._announce('deleted', count);
    },

    /**
     * Copy the selected blocks in the clipboard of Blockly.
     * @returns {boolean}
     */
    copyBlocks() {
        const data = this._toCopyData();
        Blockly.clipboard.setLastCopiedData(data);
        Blockly.clipboard.setLastCopiedWorkspace(this.workspace);
        Blockly.clipboard.setLastCopiedLocation(undefined);
        this._announce('copied', this._ids.size);
        return true;
    },

    /**
     * Duplicate the selected blocks: the copies are selected.
     */
    duplicateBlocks() {
        const count = this._ids.size;
        if (this._paste(this._toCopyData())) this._announce('duplicated', count);
        else this.workspace.getAudioManager().playErrorBeep();
    },

    /**
     * Serialize the selected blocks: the blocks following each other stay connected.
     * @private
     * @returns {Object} data for the paster
     */
    _toCopyData() {
        const roots = this.getRoots();
        const ids = new Set(roots.map(block => block.id));
        const typeCounts = {};
        const states = [];
        for (const root of roots) {
            const previous = root.getPreviousBlock();
            if (previous && ids.has(previous.id)) continue;
            let last = null;
            for (let block = root; block && ids.has(block.id); block = block.getNextBlock()) {
                const state = Blockly.serialization.blocks.save(block, { addCoordinates: !last, addNextBlocks: false, saveIds: false });
                if (last) last.next = { block: state };
                else states.push(state);
                last = state;
                for (const [type, count] of Object.entries(Blockly.common.getBlockTypeCounts(block, true))) {
                    typeCounts[type] = (typeCounts[type] || 0) + count;
                }
            }
        }
        return { paster: this.PASTER, states, typeCounts };
    },

    /**
     * Paste blocks and select them.
     * @private
     * @param {Object} data
     * @param {Blockly.utils.Coordinate} [coordinate] position of the first block (next to the copied blocks by default)
     * @returns {?Blockly.BlockSvg} first block
     */
    _paste(data, coordinate) {
        const workspace = this.workspace;
        if (workspace.isReadOnly() || !data.states.length || !workspace.isCapacityAvailable(data.typeCounts)) return null;
        const blocks = [];
        this._group(() => {
            const positions = workspace.getTopBlocks(false).map(block => block.getRelativeToSurfaceXY());
            for (const state of data.states) {
                blocks.push(Blockly.serialization.blocks.append(structuredClone(state), workspace, { recordUndo: true }));
            }
            const origin = blocks[0].getRelativeToSurfaceXY();
            let dx = coordinate ? coordinate.x - origin.x : 0;
            let dy = coordinate ? coordinate.y - origin.y : 0;
            // the copies are not exactly over other blocks (the copied ones, or the previous paste)
            do {
                dx += workspace.RTL ? -this.PASTE_OFFSET : this.PASTE_OFFSET;
                dy += this.PASTE_OFFSET;
            } while (positions.some(position => Math.hypot(position.x - origin.x - dx, position.y - origin.y - dy) < this.PASTE_OFFSET / 2));
            blocks.forEach(block => block.moveBy(dx, dy, ['paste']));
        });
        this._setIds(blocks.flatMap((block) => {
            const stack = [];
            for (let item = block; item; item = item.getNextBlock()) stack.push(item.id);
            return stack;
        }));
        blocks[0].bringToFront();
        Blockly.getFocusManager().focusNode(workspace);
        return blocks[0];
    },

    /**
     * Run a function as a single action to undo.
     * @private
     * @param {function()} action
     */
    _group(action) {
        const group = Blockly.Events.getGroup();
        if (!group) Blockly.Events.setGroup(true);
        try {
            action();
        } finally {
            Blockly.Events.setGroup(group);
        }
    },

    /**
     * Set the selected blocks (the missing ones are ignored), their highlight and the action bar.
     * @private
     * @param {Iterable<string>} ids
     */
    _setIds(ids) {
        for (const id of this._ids) {
            const block = this.workspace.getBlockById(id);
            if (block) block.getSvgRoot().classList.remove(this.SELECTED_CLASS);
        }
        this._ids = new Set([...ids].filter(id => this.workspace.getBlockById(id)));
        for (const id of this._ids) this.workspace.getBlockById(id).getSvgRoot().classList.add(this.SELECTED_CLASS);
        const colour = this.workspace.getRenderer().getConstants().SELECTED_GLOW_COLOUR || '#fc3'; // no glow in geras
        this.workspace.getInjectionDiv().style.setProperty('--vitta-selected-colour', colour);
        const count = this._ids.size;
        this._bar.hidden = !count && !this._isActive;
        this._bar.querySelector('.vittaMultiSelectCount').textContent = this.t('selected', { count });
    },

    _announce(key, count) {
        if (typeof window.updateAriaLiveRegion === 'function') window.updateAriaLiveRegion(this.t(key, { count }));
    },

    /**
     * Bar with the number of blocks selected and the actions.
     * @private
     */
    _createBar() {
        if (this._bar) this._bar.remove();
        const bar = this._bar = document.createElement('div');
        bar.className = 'vittaMultiSelectBar';
        bar.hidden = true;
        bar.setAttribute('role', 'toolbar');
        bar.setAttribute('aria-label', this.t('title'));
        const count = document.createElement('span');
        count.className = 'vittaMultiSelectCount';
        const buttons = document.createElement('div'); // together when the bar is on two lines
        bar.append(count, buttons);
        const actions = {
            duplicate: [Blockly.Msg.DUPLICATE_BLOCK, 'fa-clone', () => this.duplicateBlocks()],
            delete: [this.t('delete'), 'fa-trash', () => this.deleteBlocks()],
            close: [this.t('close'), 'fa-times', () => this.clear()]
        };
        for (const [action, [label, icon, onClick]] of Object.entries(actions)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.action = action;
            button.title = label;
            button.setAttribute('aria-label', label);
            button.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i>`;
            button.addEventListener('click', onClick);
            buttons.append(button);
        }
        this.workspace.getInjectionDiv().append(bar);
        // placed by Blockly at each resize, after its controls
        this.workspace.getComponentManager().addComponent({
            component: { id: 'vittaMultiSelectBar', position: (metrics, controls) => this._placeBar(metrics, controls), getBoundingRectangle: () => null },
            weight: 100,
            capabilities: [Blockly.ComponentManager.Capability.POSITIONABLE]
        }, true);
        this.workspace.resize();
    },

    /**
     * Place the bar at the bottom of the visible workspace: without the toolbox, nor the column of the controls (unless
     * there is not enough room: hybrid mode on a phone).
     * @private
     * @param {Blockly.MetricsManager.UiMetrics} metrics
     * @param {Array<Blockly.utils.Rect>} controls zoom, trash...
     */
    _placeBar({ viewMetrics, absoluteMetrics }, controls) {
        const svg = this.workspace.getCachedParentSvgSize();
        const viewLeft = absoluteMetrics.left, viewRight = viewLeft + viewMetrics.width;
        const middle = (viewLeft + viewRight) / 2;
        let left = viewLeft, right = viewRight;
        for (const rect of controls) {
            if ((rect.left + rect.right) / 2 < middle) left = Math.max(left, rect.right);
            else right = Math.min(right, rect.left);
        }
        if (right - left < this.BAR_MIN_WIDTH) [left, right] = [viewLeft, viewRight];
        Object.assign(this._bar.style, {
            left: left + 8 + 'px',
            right: svg.width - right + 8 + 'px',
            bottom: svg.height - absoluteMetrics.top - viewMetrics.height + 'px'
        });
    },

    /**
     * Get what is under the pointer in the main workspace.
     * @private
     * @param {Element} target
     * @returns {?{block: ?Blockly.BlockSvg}} null outside of the blocks and the background (toolbox, controls, comments...)
     */
    _getHit(target) {
        const workspace = this.workspace;
        if (target === workspace.getParentSvg() || target.classList.contains('blocklyMainBackground')) return { block: null };
        if (target.closest('.blocklyBlockCanvas') !== workspace.getCanvas()) return null;
        const draggable = target.closest('.blocklyDraggable');
        let block = draggable && workspace.getBlockById(draggable.dataset.id);
        while (block && block.isShadow()) block = block.getParent();
        return block ? { block } : null;
    },

    /**
     * @private
     * @param {PointerEvent} event
     */
    _onPointerDown(event) {
        const hit = this._getHit(event.target);
        if (!hit || !event.isPrimary || this.workspace.isReadOnly()) return;
        const { block } = hit;
        if (event.button === 0 && (event.shiftKey || (this._isActive && block))) {
            event.preventDefault();
            event.stopPropagation();
            this.workspace.hideChaff();
            this._startBox(event, block);
        } else if (event.button === 0 && this._isActive) { // the workspace can still be scrolled
            const { clientX: x, clientY: y } = event;
            this._track(event, () => {}, (e) => {
                if (Math.hypot(e.clientX - x, e.clientY - y) < this.DRAG_RADIUS) this.clear();
            });
        } else if (!this._isActive && !(event.button === 2 && block && this._ids.has(block.id))) { // right click: context menu of the selection
            this.clear();
        }
    },

    /**
     * Follow the pointer until it is released (or another finger is down).
     * @private
     * @param {PointerEvent} event
     * @param {function(PointerEvent)} onMove
     * @param {function(PointerEvent)} onUp called once the gesture is ended
     */
    _track(event, onMove, onUp) {
        this._endGesture();
        const abort = new AbortController();
        this._gesture = { abort, box: null, timer: null };
        const on = (type, listener) => window.addEventListener(type, listener, { capture: true, signal: abort.signal });
        on('pointermove', (e) => { if (e.pointerId === event.pointerId) onMove(e); });
        on('pointerup', (e) => {
            if (e.pointerId !== event.pointerId) return;
            this._endGesture();
            onUp(e);
        });
        on('pointercancel', () => this._endGesture());
        on('pointerdown', (e) => { if (e.pointerId !== event.pointerId) this._endGesture(); });
    },

    _endGesture() {
        if (!this._gesture) return;
        this._gesture.abort.abort();
        clearTimeout(this._gesture.timer);
        if (this._gesture.box) this._gesture.box.remove();
        this._gesture = null;
    },

    /**
     * Shift + click on a block (or click in the selection mode), or Shift + drag: selection box.
     * @private
     * @param {PointerEvent} event
     * @param {?Blockly.BlockSvg} block
     */
    _startBox(event, block) {
        const { clientX: x, clientY: y } = event;
        const getRect = e => ({ left: Math.min(x, e.clientX), top: Math.min(y, e.clientY), right: Math.max(x, e.clientX), bottom: Math.max(y, e.clientY) });
        let isBox = false;
        this._track(event, (e) => {
            if (!isBox && Math.hypot(e.clientX - x, e.clientY - y) < this.DRAG_RADIUS) return;
            isBox = true;
            const gesture = this._gesture;
            if (!gesture.box) {
                gesture.box = document.createElement('div');
                gesture.box.className = 'vittaMultiSelectBox';
                document.body.append(gesture.box);
            }
            const { left, top, right, bottom } = getRect(e);
            Object.assign(gesture.box.style, { left: left + 'px', top: top + 'px', width: right - left + 'px', height: bottom - top + 'px' });
        }, (e) => {
            if (isBox) {
                const { left, top, right, bottom } = getRect(e);
                const start = this._toWorkspace(left, top), end = this._toWorkspace(right, bottom);
                const blocks = this._getBlocksIn(new Blockly.utils.Rect(start.y, end.y, start.x, end.x));
                this._setIds([...this._ids, ...blocks.map(item => item.id)]);
                this._announce('selected', this._ids.size);
            } else if (block) {
                this.toggle(block);
            }
            // the keyboard shortcuts of the blocks need the focus in the workspace
            Blockly.getFocusManager().focusNode(this.workspace);
        });
    },

    _toWorkspace(clientX, clientY) {
        return Blockly.utils.svgMath.screenToWsCoordinates(this.workspace, new Blockly.utils.Coordinate(clientX, clientY));
    },

    /**
     * Get the blocks touched by a selection box: a block containing other ones is only selected from its first row, so
     * that a box can be drawn around its content. The values are selected with their block.
     * @private
     * @param {Blockly.utils.Rect} rect
     * @returns {Array<Blockly.BlockSvg>}
     */
    _getBlocksIn(rect) {
        return this.workspace.getAllBlocks(false).filter((block) => {
            if (!this.isSelectable(block) || !block.pathObject.svgPath.getClientRects().length || (block.outputConnection && block.getParent())) return false;
            const { x, y } = block.getRelativeToSurfaceXY();
            const statement = !block.isCollapsed() && block.inputList.find(input => input.type === Blockly.inputs.inputTypes.STATEMENT && input.isVisible());
            const next = block.getNextBlock(); // its first pixels are in the notch of this one
            const height = statement ? statement.connection.getOffsetInBlock().y : next ? next.getRelativeToSurfaceXY().y - y : block.height;
            const left = block.RTL ? x - block.width : x;
            return rect.intersects(new Blockly.utils.Rect(y, y + height, left, left + block.width));
        });
    },

    /**
     * Shortcuts of the selection, called before those of Blockly with the same keys (ignored without selection).
     * @private
     */
    _registerShortcuts() {
        const { KeyCodes } = Blockly.utils;
        const registry = Blockly.ShortcutRegistry.registry;
        const withCtrl = key => registry.createSerializedKey(key, [KeyCodes.CTRL_CMD]);
        const canEdit = workspace => workspace === this.workspace && !workspace.isReadOnly() && !workspace.isDragging();
        const add = (name, keyCodes, action, preconditionFn = workspace => canEdit(workspace) && this._ids.size > 0) => registry.register({
            name: 'vitta_multi_' + name, keyCodes, allowCollision: true, preconditionFn,
            callback: (workspace, event, shortcut, scope) => {
                event.preventDefault();
                action(scope);
                return true;
            }
        });
        add('delete', [KeyCodes.DELETE, KeyCodes.BACKSPACE], () => this.deleteBlocks());
        add('copy', [withCtrl(KeyCodes.C)], () => this.copyBlocks());
        add('cut', [withCtrl(KeyCodes.X)], () => {
            this.copyBlocks();
            this.deleteBlocks();
        });
        add('duplicate', [KeyCodes.D], () => this.duplicateBlocks());
        add('escape', [KeyCodes.ESC], () => this.clear(), workspace => canEdit(workspace) && (this._ids.size > 0 || this._isActive));
        const getFocusedBlock = scope => scope && scope.focusedNode && this.workspace.getNavigator().getSourceBlockFromNode(scope.focusedNode);
        add('toggle', [registry.createSerializedKey(KeyCodes.ENTER, [KeyCodes.SHIFT])], (scope) => {
            let block = getFocusedBlock(scope);
            while (block.isShadow()) block = block.getParent();
            this.toggle(block);
        }, (workspace, scope) => canEdit(workspace) && !!getFocusedBlock(scope));
    },

    /**
     * Context menu of a selected block: "Duplicate" and "Delete" act on all the selected blocks.
     * @private
     */
    _wrapContextMenu() {
        const wrap = (id, label, action) => {
            const item = Blockly.ContextMenuRegistry.registry.getItem(id);
            if (!item) return;
            const { displayText, callback } = item;
            const isMulti = scope => !!scope.block && this._ids.size > 1 && this._ids.has(scope.block.id);
            item.displayText = scope => isMulti(scope) ? label() : typeof displayText === 'function' ? displayText(scope) : displayText;
            item.callback = (scope, ...args) => isMulti(scope) ? action() : callback(scope, ...args);
        };
        wrap('blockDuplicate', () => `${Blockly.Msg.DUPLICATE_BLOCK} (${this._ids.size})`, () => this.duplicateBlocks());
        wrap('blockDelete', () => Blockly.Msg.DELETE_X_BLOCKS.replace('%1', this._ids.size), () => this.deleteBlocks());
    }
};
