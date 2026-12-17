'use strict';

/**
 * Workspace ToolboxManager: ToolboxManager
 * Copyright 2021 Vittascience.
 * https://vittascience.com 
 * 
 * Please note that not the entirety of this code is Vittascience's intellectual property.
 * 
 * This class purpose to provide a blockly toolbox creator.
 */

/** 
 * @fileoverview WorkSpace ToolboxManager 
 * @author: leomlr (Léo Meillier)
 */

/***
 * Let see default category definition by Blockly.
 * {
 *   "kind": "category",
 *   "id": "default",
 *   "name": "A category",
 *   "custom": null,
 *   "catagoryStyle": null,
 *   "cssConfig": {
 *       "icon": "icon_blockly [icon]",
 *   },
 *   "contents": []
 * }
 */

/**
 * @class ToolboxManager
 */
class ToolboxManager {
    /**
     * Creates an instance of ToolboxManager.
     * @private
     * @param {Blockly.Workspace} workspace
     * @param {Object} options
     */
    constructor(workspace, options) {
        this._workspace = workspace;
        this._level = "2";
        this._CAT_TOOLBOX = {
            "kind": "categoryToolbox",
            "id": "toolbox",
            "style": null,
            "contents": [{
                "kind": "category",
                "toolboxitemid": "search",
                "name": null,
                "style": "search_category",
                "cssConfig": {
                    "icon": "icon_blockly fas fa-search"
                }
            }]
        };
        this._FLYOUT_TOOLBOX = {
            "kind": "flyoutToolbox",
            "id": "toolbox",
            "contents": []
        };
        this._CREATE_VAR_BTN = {
            "kind": "button",
            "text": "Create variable...",
            "callbackKey": "createVariableButtonHandler"
        };
        this._options = {
            mode: TOOLBOX_STYLE_DEFAULT,
            theme: Blockly.Themes.ClassicBase,
            toolboxes: JSON.parse(JSON.stringify(TOOLBOXES))
        }
        if (options) {
            for (var key in options) {
                if (typeof options[key] !== 'undefined') {
                    this._options[key] = options[key];
                }
            }
        }
        this._mode = this._options.mode;
        this._theme = this._options.theme;
        const data = this.getToolboxBase(this._options.mode);
        this._hasCategories = (data && data.categories) ? true : false;
        this._flyoutVariables = (data && data.variable && !this._hasCategories) ? data.variable : null;
        this._toolboxTree = this._hasCategories ? this._CAT_TOOLBOX : this._FLYOUT_TOOLBOX;
        this._reducedToolboxBlocks = this._options.reducedToolboxBlocks ? this._options.reducedToolboxBlocks : null;
        this._variableNames = this._options.variableNames ? this._options.variableNames : null;
        this.keyword = "";
        this._variantBlockTypes = [
            {
                type: 'controls_if', default: '', getVariant: function (block) {
                    return 'controls_if' + (block.inputList.map(input => input.name).includes('ELSE') ? '-else' : '');
                }
            }, {
                type: 'logic_operation', default: 'and', getVariant: function (blockSVG) {
                    const op = blockSVG.getField('OP').value_.toLowerCase();
                    return this.type + '-' + (Main.getToolboxManager().isVariantInToolbox(blockSVG) ? op : this.default);
                }
            }, {
                type: 'logic_compare', default: 'eq', getVariant: function (blockSVG) {
                    const op = blockSVG.getField('OP').value_.toLowerCase();
                    return this.type + '-' + (Main.getToolboxManager().isVariantInToolbox(blockSVG) ? op : this.default);
                }
            },
            {
                type: 'math_arithmetic', default: 'add', getVariant: function (blockSVG) {
                    const op = blockSVG.getField('OP').value_.toLowerCase();
                    return this.type + '-' + (Main.getToolboxManager().isVariantInToolbox(blockSVG) ? op : this.default);
                }
            },
        ];
        this.notAllowedToRenderBlocks = [];
        this.notAllowedBoardsReason = [];
        return this;
    };
    static DISABLE_BLOCK_HELPURL_EXTENSION = false;
    // A word of the search this long can have one typo.
    static TYPO_MIN_LENGTH = 5;
    static _searchTexts = new Map();
    static _keywordsByTooltip = null;
    static DISABLE_BLOCK_COLOR_EXTENSION = false;
    static DISABLE_DISABLING_DUPLICATES_EXTENSION = false;
    /**
     * Init toolbox on workspace.
     * @public
     */
    setToolbox() {
        // blockDB built once for the whole tree (getXmlByBlockType is called for each block)
        ToolboxManager._dbCache = ToolboxManager.DB_.get();
        try {
            this._setToolboxTree();
        } finally {
            ToolboxManager._dbCache = null;
        }
        this._updateToolbox();
        this.setBlocklyTheme();
        if (this._hasCategories) {
            this._setToolboxMenuStyle();
            this._setToolboxHeader();
            this._indexBlocksWhenIdle();
        }
        Blockly.svgResize(this._workspace);
        if (Main.getInterface() == 'TI-83') {
            this._setBlockStyleForTiCode(this._getMode() === TOOLBOX_STYLE_TI_CODE);
        }
        setTimeout(() => {
            this._addVariables();
        }, 500);

    };
    /**
     * Set mode of toolbox.
     * @public
     * @param {String} mode
     */
    setMode(mode) {
        this._mode = mode;
    };
    /**
     * Restrict toolbox only with some block types.
     * @public
     * @param {Array<String>} blockTypes
     */
    restrictTo(blockTypes) {
        this._reducedToolboxBlocks = blockTypes;
        // Restrictions saved when the blocks were in the toolbox categories: their extensions are added.
        if (typeof BlockExtensions !== 'undefined') BlockExtensions.addUsedExtensions();
        this.setToolbox();
    };
    /**
     * Reset restriction of toolbox.
     * @public
     */
    resetRestriction() {
        this._reducedToolboxBlocks = null;
        this.setToolbox();
    };
    /**
     * Setup specific variables in toolbox.
     * @public
     * @param {Array<String>} variableNames
     */
    setWorkspaceVariables(variableNames) {
        this._variableNames = variableNames;
        this.setToolbox();
    };
    /**
     * Get mode of toolbox.
     * @private
     * @return {String} mode
     */
    _getMode() {
        return this._mode;
    };
    /**
     * Set level of toolbox.
     * @private
     * @param {String} level
     */
    _setLevel(level) {
        this._level = level;
    };
    /**
     * Get level of toolbox.
     * @private
     * @return {String} mode
     */
    _getLevel() {
        return this._level;
    };
    /**
     * Update toolbox on workspace.
     * @param {Object} tree
     * @private
     */
    _updateToolbox(tree) {
        if (tree === undefined) {
            tree = Object.assign({}, this._getToolboxTree());
        }
        this._workspace.updateToolbox(tree);
        if (typeof BlockExtensions !== 'undefined') BlockExtensions.addRemoveButtons(this._workspace);
    };
    /**
     * Get defined toolbox.
     * @private
     * @return {Object} toolbox
     */
    _getToolbox() {
        return this._workspace.getToolbox();
    };
    /**
     * Get defined toolbox tree.
     * @return {Object} tree
     */
    _getToolboxTree() {
        return this._toolboxTree;
    };
    /**
     * Get defined toolbox tree.
     * @private
     * @return {Array<Object>} tree.contents
     */
    _getToolboxTreeContent() {
        return this._getToolboxTree().contents;
    };
    /**
     * Get category by Id.
     * @private
     * @param {String} categoryId
     * @return {Blockly.ToolboxCategory} category
     */
    _getCategory(categoryId) {
        return this._getToolbox().getToolboxItemById(categoryId);
    };
    /**
     * Get content of category.
     * @private
     * @param {String} categoryId
     * @return {Array<Object>} mode
     */
    _getCategoryContent(categoryId) {
        return this._getToolboxCategoryDefinition(categoryId)?.contents;
    };
    /**
     * Get toolbox constants data by mode.
     * @public
     * @param {String} mode
     * @return {Object} toolboxData
     */
    getToolboxBase(mode) {
        if (mode === undefined) {
            mode = this._getMode();
        }
        return Object.assign({}, this._options.toolboxes.find(obj => obj.id === mode));
    };
    /**
     * Get list of block types defined to restrict the toolbox.
     * @public
     * @returns {Array<string>} reducedToolboxBlocks
     */
    getToolboxRestricted() {
        return this._reducedToolboxBlocks;
    };
    /**
     * Set toolbox of workspace blockly.
     * @private
     */
    _setToolboxTree() {
        this._emptyToolboxTree();
        if (this._hasCategories) {
            this._toolboxTree.kind = "";
            const base = this.getToolboxBase();
            const categories = base.categories;
            const subcategories = base.subcategories;
            const baseContents = base[this._getLevel() === "1" ? 'content-simple' : 'content'];
            if (categories !== null) {
                for (var i = 0; i < categories.length; i++) {
                    const catContent = baseContents ? baseContents[categories[i].toolboxitemid] : null;
                    // sub-categories: from the "subcategories" of the toolbox, else written in the category (contents),
                    // which _cloneCategoryForPush empties (TI-83 code toolbox)
                    const inlineSubCategories = Array.isArray(categories[i].contents) && categories[i].contents.some(item => item.kind === 'category')
                        ? categories[i].contents : null;
                    const subCatContent = (subcategories && subcategories[categories[i].toolboxitemid]) || inlineSubCategories;
                    if (ToolboxManager.hasToBeAdded(categories[i])) {
                        this._pushCategoryContent(categories[i], catContent, subCatContent);
                    } else {
                        this._disableBlocksAccordingToBoard(catContent, categories[i].onlyBoards);
                    }
                }
            }
            if (typeof BlockExtensions !== 'undefined') BlockExtensions.pushToolbox(this);
        } else {
            this._pushFlyout(ToolboxManager.DB_.get());
            this.pushVariable('variable', true);
        }

    };
    /**
     * Empty toolbox of workspace blockly.
     * @private
     */
    _emptyToolboxTree() {
        let len = this._getToolboxTreeContent().length;
        const toolboxContents = this._getToolboxTreeContent();
        for (var i = 0; i < len; i++) {
            this._emptyItem(toolboxContents[i]);
        }
        if (toolboxContents[0] && toolboxContents[0].toolboxitemid == 'search') {
            len = len - 1;
        }
        for (var i = 0; i < len; i++) {
            toolboxContents.pop();
        }
    };
    /**
     * Empty content of item.
     * @param {object} item
     * @private
     */
    _emptyItem(item) {
        if (item.contents && item.contents.length > 0) {
            for (var j = 0; j < item.contents.length; j++) {
                if (item.contents[j].kind === "category") {
                    this._emptyItem(item.contents[j]);
                }
            }
            item.contents.length = 0;
        }
    };
    /**
     * Push a flyout tree with blocks and update.
     * @private
     * @param {Object} category
     */
    _pushFlyout(blocks) {
        blocks.forEach(e => this._getToolboxTreeContent().push(e));
        this._updateToolbox();
    };
    /**
     * Push variable to flyout.
     * @public
     */
    pushVariable(name, button) {
        if (this._flyoutVariables) {
            const blocks = this._flyoutVariables(name ? name : 'variable');
            if (button) {
                this._getToolboxTreeContent().push(this._CREATE_VAR_BTN);
            }
            blocks.forEach(e => this._getToolboxTreeContent().push(e));
            this._updateToolbox();
        }
    };
    /**
     * Push a category in toolbox and update.
     * @private
     * @param {Object} category
     */
    _pushCategory(category) {
        this._getToolboxTreeContent().push(this._cloneCategoryForPush(category));
    };
    /**
     * Push a sub category in category of toolbox and update.
     * @private
     * @param {string} categoryId
     * @param {Object} subCategory 
     */
    _pushSubCategory(categoryId, subCategory) {
        const category = this._getToolboxCategoryDefinition(categoryId);
        if (!category) return;
        if (!Array.isArray(category.contents)) {
            category.contents = [];
        }
        category.contents.push(this._cloneCategoryForPush(subCategory));
    };
    /**
     * Push content of a category in toolbox.
     * @private
     * @param {Object} category
     * @param {Array<Object> | string} content
     * @param {Array<Object>} subCatContent
     */
    _pushCategoryContent(category, catContent, subCatContent) {
        if (category.kind === "sep") {
            this._pushCategory(category);
            return;
        }
        if (!catContent) {
            this._pushCategory(category);
            return;
        }
        if (catContent === "customized") {
            this._pushCustomizedItem(category, {
                category, categoryId: category.toolboxitemid, subCat: null,
                state: {
                    categoryAdded: false,
                    subCategoriesAdded: new Set(),
                    labelAdded: false
                }
            });
            return;
        }
        if (Array.isArray(catContent)) {
            this._pushContent(category, catContent, subCatContent);
            return;
        }
        this._pushCategory(category);
        const state = {
            categoryAdded: true,
            subCategoriesAdded: new Set(),
            labelAdded: false
        };
        for (const [subCategoryId, subCategoryContent] of Object.entries(catContent)) {
            const subCat = this._getSubCategoryById(subCatContent, subCategoryId);
            if (subCat && !ToolboxManager.hasToBeAdded(subCat)) {
                this._disableBlocksAccordingToBoard(subCategoryContent, subCat.onlyBoards);
                continue;
            }
            // path of the sub-categories to create in the tree before the first block (_pushItem)
            const subCatPath = subCat ? [{ parentCategoryId: category.toolboxitemid, categoryId: subCategoryId, subCat }] : [];
            if (Array.isArray(subCategoryContent)) {
                this._pushContentItems(subCategoryContent, {
                    category, categoryId: subCategoryId, parentCategoryId: category.toolboxitemid, subCat, subCatContent, subCatPath, state
                });

                continue;
            }
            if (subCategoryContent && typeof subCategoryContent === "object") {
                for (const [nestedSubCategoryId, nestedItems] of Object.entries(subCategoryContent)) {
                    if (!Array.isArray(nestedItems)) continue;
                    const nestedSubCat = this._getSubCategoryById(subCatContent, nestedSubCategoryId);
                    const nestedPath = nestedSubCat ? [...subCatPath, { parentCategoryId: subCategoryId, categoryId: nestedSubCategoryId, subCat: nestedSubCat }] : subCatPath;
                    this._pushContentItems(nestedItems, {
                        category, categoryId: nestedSubCategoryId, parentCategoryId: subCategoryId, subCat: nestedSubCat, subCatContent, subCatPath: nestedPath, state
                    });
                }
            }
        }
    };
    /**
     * Push a category or subcategory if customized blocks are available.
     * @private
     * @param {Object} item
     * @param {Object} context
     */
    _pushCustomizedItem(item, context) {
        if (!item) return;
        // dynamic categories (Variables, Functions) have no block to match: during a search, only kept when
        // their name matches (they were shown for any keyword, even with no result)
        if (this.keyword && !ToolboxManager.cleanString(Blockly.utils.parsing.replaceMessageReferences(item.name || ''))
            .includes(ToolboxManager.cleanString(this.keyword).trim())) return;
        const pushIfPresence = (cat) => {
            if (!this._reducedToolboxBlocks || !this._reducedToolboxBlocks.length) {
                this._pushItem(context);
                return;
            }
            const types = Object.keys(Blockly.Blocks).filter(type => type.includes(cat));
            if (this._reducedToolboxBlocks.some(type => types.includes(type))) {
                this._pushItem(context);
            }
        };
        // The flyouts of these categories are ours (vittascience_patches.js, procedures.js): they replace the core ones,
        // which the workspace registers when it is created.
        if (item.custom === "VARIABLE") {
            pushIfPresence('variables_');
            this._workspace.registerToolboxCategoryCallback(item.custom, function (ws) {
                return Blockly.Variables.flyoutCategory(ws);
            });
        } else if (item.custom === "PROCEDURE") {
            pushIfPresence('procedures_');
            this._workspace.registerToolboxCategoryCallback(item.custom, function (ws) {
                return Blockly.Procedures.flyoutCategory(ws);
            });
        } else if (item.custom === "PROCEDURE_CPP") {
            pushIfPresence('cpp_procedures_');
            this._workspace.registerToolboxCategoryCallback(item.custom, function (ws) {
                return Blockly.Procedures.flyoutCategory(ws, 'cpp');
            });
        } else if (item.custom === "PROCEDURE_PY") {
            pushIfPresence('py_procedures_');
            this._workspace.registerToolboxCategoryCallback(item.custom, function (ws) {
                return Blockly.Procedures.flyoutCategory(ws, 'py');
            });
        }
    };
    /**
     * Push category and subcategory once according to context.
     * @private
     * @param {Object} context
     */
    _pushItem(context) {
        if (!context.state.categoryAdded) {
            this._pushCategory(context.category);
            context.state.categoryAdded = true;
        }
        if (Array.isArray(context.subCatPath)) {
            for (const item of context.subCatPath) {
                if (!context.state.subCategoriesAdded.has(item.categoryId)) {
                    this._pushSubCategory(item.parentCategoryId, item.subCat);
                    context.state.subCategoriesAdded.add(item.categoryId);
                }
            }
        }
    };
    /**
     * Push content of a category in toolbox.
     * @private
     * @param {Object} category
     * @param {Array<Object> | string} content
     * @param {Array<Object>} subCatContent
     */
    _pushContent(category, content, subCatContent) {
        if (!Array.isArray(content) || !content.length) {
            return;
        }
        const state = {
            categoryAdded: false,
            subCategoriesAdded: new Set(),
            labelAdded: false
        };
        const context = {
            category, categoryId: category.toolboxitemid, parentCategoryId: category.toolboxitemid, subCat: null, subCatPath: [], subCatContent, state
        };
        this._pushContentItems(content, context);
    };
    /**
     * Push content of a sub category 
     * @param {Array<object>} items 
     * @param {object} context 
     */
    _pushContentItems(items, context) {
        if (!Array.isArray(items)) return;
        for (const item of items) {
            if (!item) continue;
            if (!ToolboxManager.hasToBeAdded(item)) {
                this._disableBlocksAccordingToBoard(item, item.onlyBoards);
                continue;
            }
            if (item.blocks?.length) {
                this._pushBlockItems(
                    item, context.categoryId, context.category, context.parentCategoryId, context.subCat, context.subCatPath, context.state
                );
                continue;
            }
            if (item.contents) {
                const hasSubCategoryId = item.subCategoryId !== undefined && item.subCategoryId !== null;
                const subCategoryId = hasSubCategoryId ? item.subCategoryId : context.categoryId;
                const subCat = hasSubCategoryId ? this._getSubCategoryById(context.subCatContent, subCategoryId) : context.subCat;
                const parentCategoryId = hasSubCategoryId ? context.categoryId : context.parentCategoryId;
                const subCatPath = hasSubCategoryId && subCat ? [
                    ...context.subCatPath, { parentCategoryId, categoryId: subCategoryId, subCat }
                ] : context.subCatPath;
                if (subCat && !ToolboxManager.hasToBeAdded(subCat)) {
                    this._disableBlocksAccordingToBoard(item.contents, subCat.onlyBoards);
                    continue;
                }
                if (item.contents === "customized") {
                    this._pushCustomizedItem(subCat, {
                        ...context, categoryId: subCategoryId, parentCategoryId, subCat, subCatPath
                    });
                    continue;
                }
                this._pushContentItems(item.contents, {
                    ...context, categoryId: subCategoryId, parentCategoryId, subCat, subCatPath
                });
                continue;
            }
            if (item.message) {
                // an information message is not a search result (the empty Robots category was always shown)
                if (this.keyword) continue;
                if (!context.state.categoryAdded) {
                    this._pushCategory(context.category);
                    context.state.categoryAdded = true;
                }
                this._addLabel(context.categoryId, item.label);
                continue;
            }
            // Button opening a page in a new tab ({"button": text, "link": url}), not in the search results, and not in
            // Capytale with "hideInCapytale"
            if (item.link) {
                if (this.keyword || (item.hideInCapytale && typeof IS_CAPYTALE_CONTEXT !== 'undefined')) continue;
                if (!context.state.categoryAdded) {
                    this._pushCategory(context.category);
                    context.state.categoryAdded = true;
                }
                this._addLinkButton(context.categoryId, item.button, item.link);
            }
        }
    };
    /**
     * Add a button opening a page in a new tab, in toolbox by category id.
     * @private
     * @param {String} categoryId
     * @param {String} text text of the button (%{BKY_...} message references allowed)
     * @param {String} url
     */
    _addLinkButton(categoryId, text, url) {
        const callbackKey = 'OPEN_LINK_' + url.replace(/[^a-z0-9_]/gi, '_');
        if (!this._toolboxLinkCallbacks) this._toolboxLinkCallbacks = new Set();
        if (!this._toolboxLinkCallbacks.has(callbackKey)) {
            this._workspace.registerButtonCallback(callbackKey, () => window.open(url, '_blank', 'noopener,noreferrer'));
            this._toolboxLinkCallbacks.add(callbackKey);
        }
        const catContent = this._getCategoryContent(categoryId);
        if (catContent) {
            catContent.push({
                "kind": "button",
                "text": Blockly.utils.parsing.replaceMessageReferences(text),
                "callbackKey": callbackKey
            });
        }
    };
    /**
     * Push filtered blocks of a single item into the toolbox.
     * Core shared between _pushContent and _pushCategoryContent.
     * @private
     * @param {Object} item - objet avec .blocks et optionnellement .label
     * @param {String} categoryId
     * @param {Object} parentCategory
     * @param {string} parentCategoryId 
     * @param {Object|null} subCat
     * @param {{ categoryAdded: boolean, subCategoriesAdded: Set, labelAdded: boolean }} state
     */
    _pushBlockItems(item, categoryId, parentCategory, parentCategoryId, subCat, subCatPath, state) {
        if (!item.blocks?.length) return;
        const hasLabel = item.label != null;
        state.labelAdded = false;
        for (const blockType of item.blocks) {
            const catLabel = this._getCategoryLabels(hasLabel, categoryId, item.label);
            const isMatching = ToolboxManager.isMatchingBlock(blockType, this.keyword, catLabel);
            const inRestriction = !this._reducedToolboxBlocks
                || this._reducedToolboxBlocks.includes(blockType);
            if (!isMatching || !inRestriction) continue;
            this._pushItem({
                category: parentCategory, categoryId, parentCategoryId, subCat, subCatPath, state
            });
            if (hasLabel && !state.labelAdded) {
                this._addLabel(categoryId, item.label);
                state.labelAdded = true;
            }
            this._addBlock(categoryId, blockType);
        }
    };
    /**
     * Get defined xml by block type.
     * @static
     * @param {string} blockType 
     * @returns {string} xml
     */
    static getXmlByBlockType(blockType) {
        const content = (ToolboxManager._dbCache || ToolboxManager.DB_?.get())[blockType];
        blockType = blockType.split('-')[0];
        if (Blockly.Blocks[blockType]) {
            return '<block type="' + blockType + '">' + (content ? content : '') + '</block>';
        } else {
            console.error("[ToolboxManager] Block with type '" + blockType + "' is not defined.")
        }
    };
    /**
     * Add block in toolbox by category id.
     * @private
     * @param {String} categoryId
     * @param {String} blockType
     */
    _addBlock(categoryId, blockType) {
        if (INTERFACE_NAME !== 'web') {
            const boardId = Blockly.Constants.getSelectedBoard();
            if (typeof EXCLUDED_BLOCKS_BY_BOARD !== 'undefined' && EXCLUDED_BLOCKS_BY_BOARD[boardId]
                && EXCLUDED_BLOCKS_BY_BOARD[boardId].includes(blockType)) {
                this._disableBlocksAccordingToBoard(blockType);
                return;
            }
        }
        let xml = ToolboxManager.getXmlByBlockType(blockType);
        if (xml) {
            if (Blockly.MESSAGES !== undefined) {
                xml = xml.replace(/(^|[^%]){(\w+)}/g, (m, p1, p2) => p1 + Blockly.MESSAGES[p2]);
            }
            try {
                Blockly.utils.xml.textToDom(xml);
                const block = {
                    "kind": "block",
                    "blockxml": xml
                }
                if (INTERFACE_NAME == 'TI-83' && this._mode === TOOLBOX_STYLE_TI_CODE) {
                    block['gap'] = '16';
                }
                const catContent = this._getCategoryContent(categoryId);
                if (catContent) {
                    catContent.push(block);
                }
            } catch (e) {
                console.error(e)
            }
        }
    };
    /**
     * Add label in toolbox by category id.
     * @private
     * @param {String} categoryId
     * @param {String} label
     */
    _addLabel(categoryId, label) {
        const catContent = this._getCategoryContent(categoryId);
        if (catContent) {
            catContent.push({
                "kind": "label",
                "text": label,
                "web-class": "myLabelStyle"
            });
        }
        /*
        if (categoryId == "ia" && label == Blockly.Msg['SUBCATEGORY_VITTAIA_SENSOR_DATA']) {
            const url = CDN_PATH + "/ia/sensors";
            const callbackKey = 'OPEN_LINK_' + encodeURIComponent(url).replace(/[^a-z0-9_]/gi, '_');
            if (!this._toolboxLinkCallbacks) this._toolboxLinkCallbacks = new Set();
            if (!this._toolboxLinkCallbacks.has(callbackKey)) {
                this._workspace.registerButtonCallback(callbackKey, () => {
                    window.open(url, '_blank', 'noopener,noreferrer');
                });
                this._toolboxLinkCallbacks.add(callbackKey);
            }
            this._getCategoryContent(categoryId).push({
                "kind": "button",
                "text": "Entraîner un modèle",
                "callbackKey": callbackKey,
                "web-class": "vitta-button"
            });
        }*/
    };
    /**
     * Update specific variables in toolbox.
     * @private
     */
    _addVariables() {
        if (this._variableNames) {
            for (var i of this._variableNames) {
                this._workspace.getVariableMap().createVariable(i);
            }
        }
    };
    /**
     * Blockly theme chosen by the user (local storage), also given to Blockly.inject so that blocks never render with the default theme.
     * @return {Blockly.Theme}
     */
    static getUserBlocklyTheme() {
        const themeLabel = localStorage.getItem('theme') || "light";
        const font = localStorage.getItem('font') || "basic";
        const theme = Blockly.Themes[THEMES[themeLabel][font]] || Blockly.Themes.ClassicBase;
        theme.setStartHats(true);
        return theme;
    };
    /**
     * Change theme of workspace blockly by user local storage.
     * @public
     * @param {Blockly.Theme} theme
     */
    setBlocklyTheme() {
        this._theme = ToolboxManager.getUserBlocklyTheme();
        this._workspace.setTheme(this._theme);
        // setTheme only restyles the blocks already rendered: render them again so that their
        // shape follows the theme too (start hats of a project loaded before).
        this._workspace.render();
    };
    /**
     * Set border-left color, tree icon html, tree icon color and tree label color.
     * @private
     */
    _setToolboxMenuStyle() {
        const rows = document.getElementsByClassName('blocklyToolboxCategory');
        const toolboxCat = this._getToolboxTree().contents;
        let i = 0;
        const setStyle = (categories, subcat = false) => {
            for (var cat in categories) {
                if (categories[cat].kind == "category") {
                    let catStyle = categories[cat].style;
                    if (catStyle) {
                        let colour = "#000";
                        if (this._theme.categoryStyles[catStyle]) {
                            colour = this._theme.categoryStyles[catStyle].colour;
                        }
                        const catId = categories[cat].toolboxitemid;
                        if (catStyle !== "search_category") {
                            // The category id is on the row up to Blockly 11, on its container since Blockly 12.
                            const idElement = document.getElementById(catId);
                            const blocklyRow = idElement.classList.contains('blocklyToolboxCategoryContainer')
                                ? idElement.querySelector(':scope > .blocklyToolboxCategory')
                                : idElement;
                            const blocklyInput = document.getElementById(catId + ".label");
                            if (rows[i] && !subcat) {
                                blocklyRow.style.cssText = "padding-inline-start: 0px; font-family:var(--text-1); border-inline-start: 8px solid; text-align: start;";
                            }
                            blocklyRow.style.color = colour;
                            blocklyInput.style.color = colour;
                        }
                        if (subcat) {
                            catStyle = catId + '_subcategory';
                        }
                        ToolboxManager._injectSVGIcons(catStyle);
                    }
                    if (!subcat) {
                        i++;
                    }
                    setStyle(categories[cat].contents, true);
                }
            }
        };
        setStyle(toolboxCat);
    };
    /**
     * Control block style without color in texas-instruments-code toolbox mode. (TI-83)
     * @private
     * @param {boolean} enable
     */
    _setBlockStyleForTiCode(enable) {
        const toolboxDiv = document.querySelector('.blocklyToolbox');
        if (enable) {
            toolboxDiv.addEventListener('click', ToolboxManager._updateToolboxSizeEvent);
            const checkStyle = document.getElementById('blocklyStyleTiCode');
            if (checkStyle) checkStyle.remove();
            const style = document.createElement('style');
            style.innerHTML = `
                .blocklyPath {
                    fill: white !important;
                    stroke: var(--text-0) !important;
                    stroke-width: 2 !important;
                } 
                .blocklyText{
                    fill: #000000 !important;
                }
                .blocklyPath.blocklyPathSelected {
                    fill: transparent !important;
                    filter: none !important;
                    stroke: yellow;
                }`;
            style.id = 'blocklyStyleTiCode';
            document.head.appendChild(style);
        } else {
            toolboxDiv.removeEventListener('click', ToolboxManager._updateToolboxSizeEvent);
            const style = document.getElementById('blocklyStyleTiCode');
            if (style) style.remove();
        }
    };
    /**
     * Animation to update editor size in case of subcategories (TI-83)
     * @private
     * @static
     */
    static _updateToolboxSizeEvent() {
        const toolboxDiv = document.querySelector('.blocklyToolbox');
        if ($_GET('simu') == 1) {
            $('#generator').animate({
                width: $(window).width() - toolboxDiv.offsetWidth - 500,
            }, '100');
        } else {
            $('#generator').animate({
                width: $(window).width() - toolboxDiv.offsetWidth,
            }, '100');
        }
    };
    /**
     * Inject SVG icons in the toolbox for a specific category.
     * @private
     * @static
     * @param {String} catStyle
     * */
    static _injectSVGIcons(catStyle) {
        const inject = (id) => $(id + " .svgIcon").html(TOOLBOXES_SVGS[catStyle]);
        switch (catStyle) {
            case "procedure_category":
                inject("#procedures");
                break;
            case "backpack_display_subcategory":
                inject("#backpack_display");
                break;
            default:
                inject("#" + catStyle.replace('_category', '').replace('_subcategory', ''));
                break;
        }
    };
    /**
     * Set toolbox header by adding search input and toolbox level.
     * @private
     * @return {void}
     */
    _setToolboxHeader() {
        const searchInputId = "search-block-input";
        const searchAttributes = {
            "id": searchInputId,
            "name": "blockly_block_search",
            "type": "text",
            "placeholder": Blockly.MESSAGES.search,
            "class": "blocklyTreeSearch",
            "autocomplete": "one-time-code",
            "maxlength": "30",
            "size": "10",
            "value": this.keyword
        };
        // Set input attributes
        const search = document.createElement("input");
        for (let attr in searchAttributes) {
            search.setAttribute(attr, searchAttributes[attr]);
        }
        // Removing pointer events on category button
        const container = document.getElementsByClassName("blocklyToolboxCategoryGroup")[0].firstChild;
        const pointerEvent = container.getElementsByClassName("blocklyTreeRowContentContainer")[0];
        pointerEvent.style.removeProperty("pointer-events");
        // Replacing span label by a search input
        let searchCat = document.getElementById("search.label") || document.querySelector('#search .blocklyToolboxCategoryLabel');
        if (searchCat) {
            const stop = (e) => e.stopPropagation();
            ['mousedown', 'click', 'dblclick', 'pointerdown'].forEach(e => search.addEventListener(e, stop));
            search.addEventListener('touchstart', stop, { passive: true });
            // the input in a field holding the clear button at its end
            const field = document.createElement('span');
            field.className = 'search-block-field';
            field.appendChild(search);
            searchCat.replaceWith(field);
            // its tree item was named by the replaced label (aria-labelledby="search.label"): named by the input instead
            const searchItem = field.closest('[role="treeitem"]');
            if (searchItem) {
                searchItem.removeAttribute('aria-labelledby');
                searchItem.setAttribute('aria-label', search.getAttribute('placeholder') || search.getAttribute('aria-label') || '');
            }
            // one click to clear the search (the toolbox is rebuilt at each search: shown while there is a keyword)
            if (this.keyword) {
                const label = i18next.t('code.blockly.clearSearch');
                const clear = document.createElement('button');
                clear.type = 'button';
                clear.id = 'search-block-clear';
                clear.title = label;
                clear.setAttribute('aria-label', label);
                clear.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
                ['mousedown', 'dblclick', 'pointerdown'].forEach(e => clear.addEventListener(e, stop));
                clear.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.keyword = '';
                    this.setToolbox();
                    document.getElementById(searchInputId)?.focus();
                });
                field.appendChild(clear);
            }
        }
        if (INTERFACE_NAME == "esp32") {
            const levelDiv = document.getElementById("toolbox-level");
            if (levelDiv === null) {
                this._appendLevelDiv(searchInputId);
            }
        }
        // Define search behaviour
        const delay = function (callback, ms) {
            var timer = 0;
            return function () {
                var context = this, args = arguments;
                clearTimeout(timer);
                timer = setTimeout(function () {
                    callback.apply(context, args);
                }, ms || 0);
            };
        };
        // Add search event listener on key up
        $("#" + searchInputId).keyup(delay((e) => {
            if (!(e.keyCode == 65 && e.ctrlKey) && !(e.ctrlKey) && !(e.keyCode == 17)) {
                this.keyword = $("#" + searchInputId).val();
                this.setToolbox();
                this._trackEmptySearch();
                $("#" + searchInputId).val("");
                document.getElementById(searchInputId).focus();
                $("#" + searchInputId).val(this.keyword);
            }
        }, 100));
    };
    /**
     * Append level div after search div at the top of toolbox.
     * @private
     * @param {String} searchInputId 
     */
    _appendLevelDiv(searchInputId) {
        const levelDiv = document.createElement("div");
        levelDiv.setAttribute("id", "toolbox-level");
        const search = document.getElementById(searchInputId);
        (search.closest('.search-block-field') || search).after(levelDiv);
        $('#toolbox-level').append('<span>' + Blockly.MESSAGES.setLevel + '</span>');
        const checkedSimple = this._getLevel() === "1" ? "checked" : "";
        const checkedAdvanced = this._getLevel() === "2" ? "checked" : "";
        const switcherHtml = '<div class="d-flex">'
            + '<div class="switcher">'
            + '<input type="radio" name="toolboxLevelToggler" value="1" id="toggleToolboxLevel" class="switcher__input switcher__input--yin toolboxSwitcher" ' + checkedSimple + '>'
            + '<label for="toggleToolboxLevel" class="switcher__label">1</label>'
            + '<input type="radio" name="toolboxLevelToggler" value="2" id="toggleToolboxAdvanced" class="switcher__input switcher__input--right toolboxSwitcher" ' + checkedAdvanced + '>'
            + '<label for="toggleToolboxAdvanced" class="switcher__label">2</label>'
            + '<span class="switcher__toggle"></span>'
            + '</div>';
        $('#toolbox-level').append(switcherHtml);
        var that = this;
        $('input[type=radio][name=toolboxLevelToggler]').change(function () {
            that._setLevel(this.value);
            that.setToolbox();
            if (this.value === "1") {
                switchBlockMode();
            } else {
                switchMixedMode();
            }
        });
    };
    /**
     * Get the subcategory by id.
     * @param {Array<Object>} subCatContent 
     * @param {string} subCategoryId 
     * @returns {object} subCat
     */
    _getSubCategoryById(subCatContent, subCategoryId) {
        if (!Array.isArray(subCatContent) || !subCategoryId) return null;
        for (const item of subCatContent) {
            if (item.toolboxitemid === subCategoryId) return item;
            const subCat = this._getSubCategoryById(item.contents, subCategoryId);
            if (subCat) return subCat;
        }
        return null;
    };
    /**
     * Get category definition recursively from toolbox tree.
     * @private
     * @param {string} categoryId
     * @param {Array<Object>} contents
     * @returns {Object|null} category
     */
    _getToolboxCategoryDefinition(categoryId, contents = this._getToolboxTreeContent()) {
        for (const item of contents) {
            if (item.toolboxitemid === categoryId) return item;
            if (Array.isArray(item.contents)) {
                const found = this._getToolboxCategoryDefinition(categoryId, item.contents);
                if (found) return found;
            }
        }
        return null;
    };
    /**
     * Clone category before pushing it in toolbox tree.
     * @private
     * @param {Object} category
     * @returns {Object} clone
     */
    _cloneCategoryForPush(category) {
        const clone = { ...category };
        if (Array.isArray(clone.contents)) {
            clone.contents = [];
        }
        return clone;
    };
    /**
     * Append level div after search div at the top of toolbox.
     * @private
     * @param {Object|Array} content 
     */
    _disableBlocksAccordingToBoard(content, boards) {
        const wsBlocks = Main.getAllBlocks();
        const disableBlock = (type) => {
            const blockSvg = wsBlocks.find(block => block.type == type);
            if (blockSvg) {
                blockSvg.setDisabledReason(true, Blockly.constants.MANUALLY_DISABLED);
                this.notAllowedToRenderBlocks.push(blockSvg.type);
                if (!this.notAllowedBoardsReason.includes(boards)) {
                    this.notAllowedBoardsReason.push(boards);
                }
            }
        };
        if (content && typeof content === 'string') {
            disableBlock(content);
        } else if (content && content.blocks) {
            for (const type of content.blocks) {
                disableBlock(type);
            }
        } else if (content && content.length) {
            for (const subCat of content) {
                if (typeof subCat == 'object') {
                    if (subCat.contents) {
                        this._disableBlocksAccordingToBoard(subCat.contents, boards);
                    } else {
                        this._disableBlocksAccordingToBoard(subCat, boards);
                    }
                }
            }
        }
    };
    static setupSearchWorkspace() {
        if (!Blockly._searchWorkspace || Blockly._searchWorkspace.isDisposed?.()) {
            Blockly._searchWorkspace = new Blockly.Workspace();
        }
        return Blockly._searchWorkspace;
    };
    /**
     * Return true if block is matching with keyword to be added in toolbox.
     * @static
     * @param {String} blockType
     * @param {String} keyword
     * @param {String} catLabel
     * @return {boolean}
     */
    static isMatchingBlock(blockType, keyword, catLabel) {
        if (keyword.trim() === "") return true;
        return ToolboxManager.isMatchingText(ToolboxManager.getSearchText(blockType) + ' ' + (catLabel || ''), keyword);
    };
    /**
     * Return true if every word of the keyword is in the text, in any order and with one typo at most in the long words.
     * @static
     * @param {String} text
     * @param {String} keyword
     * @return {boolean}
     */
    static isMatchingText(text, keyword) {
        text = ToolboxManager.cleanString(text);
        const textWords = text.split(/[^\p{L}\p{N}]+/u);
        return ToolboxManager.cleanString(keyword).split(/\s+/).filter(Boolean).every(word => text.includes(word)
            || (word.length >= ToolboxManager.TYPO_MIN_LENGTH && textWords.some(textWord => ToolboxManager.isOneTypoAway(word, textWord))));
    };
    /**
     * Return true if the two words differ by one letter added, removed, replaced, or two letters swapped.
     * @static
     * @param {String} a
     * @param {String} b
     * @return {boolean}
     */
    static isOneTypoAway(a, b) {
        if (Math.abs(a.length - b.length) > 1) return false;
        let i = 0;
        while (i < a.length && a[i] === b[i]) i++;
        const sameEnd = (startA, startB) => a.slice(startA) === b.slice(startB);
        return sameEnd(i + 1, i + 1) || sameEnd(i + 1, i) || sameEnd(i, i + 1)
            || (a[i] === b[i + 1] && a[i + 1] === b[i] && sameEnd(i + 2, i + 2));
    };
    /**
     * Get the searchable text of a block, built once: the blocks are created in a hidden workspace to read their texts.
     * @static
     * @param {String} blockType
     * @return {String}
     */
    static getSearchText(blockType) {
        if (ToolboxManager._searchTexts.has(blockType)) return ToolboxManager._searchTexts.get(blockType);
        let text = blockType;
        const blockXml = ToolboxManager.getXmlByBlockType(blockType);
        if (blockXml) {
            const ws = ToolboxManager.setupSearchWorkspace();
            ws.clear();
            const xmlToLoad = Blockly.utils.xml.textToDom('<xml xmlns="http://www.w3.org/1999/xhtml">' + blockXml + '</xml>');
            ToolboxManager.DISABLE_BLOCK_COLOR_EXTENSION = true;
            ToolboxManager.DISABLE_BLOCK_HELPURL_EXTENSION = true;
            ToolboxManager.DISABLE_DISABLING_DUPLICATES_EXTENSION = true;
            try {
                Blockly.Xml.domToWorkspace(xmlToLoad, ws);
                const block = ws.getAllBlocks().find(block => block.type === blockType.split('-')[0]);
                if (block) text += ' ' + ToolboxManager._getBlockTexts(block);
            } catch (e) {
                // A block which cannot be created stays searchable by its type, and does not stop the search of the others.
                console.error(`[ToolboxManager] Unable to index block '${blockType}'.`, e);
            }
            ToolboxManager.DISABLE_BLOCK_COLOR_EXTENSION = false;
            ToolboxManager.DISABLE_BLOCK_HELPURL_EXTENSION = false;
            ToolboxManager.DISABLE_DISABLING_DUPLICATES_EXTENSION = false;
        }
        ToolboxManager._searchTexts.set(blockType, text);
        return text;
    };
    /**
     * Get the texts of a block: labels, dropdown options, tooltip without its image, and keywords of the tooltip.
     * @private
     * @static
     * @param {Blockly.Block} block
     * @return {String}
     */
    static _getBlockTexts(block) {
        const texts = [];
        for (const input of block.inputList) {
            for (const field of input.fieldRow) {
                if (field instanceof Blockly.FieldLabel) {
                    texts.push(field.getValue());
                } else if (field instanceof Blockly.FieldDropdown && Array.isArray(field.menuGenerator_)) {
                    texts.push(...field.menuGenerator_.map(option => typeof option[0] === 'string' ? option[0] : option[0].alt));
                }
            }
        }
        let tooltip = block.tooltip;
        while (typeof tooltip === 'function') tooltip = tooltip();
        if (typeof tooltip === 'string') {
            tooltip = tooltip.split(Blockly.Tooltip.SEP).pop();
            // A tooltip can be made of several messages (ROBOTS_WAITING_BUTTON_TOOLTIP).
            const keywords = Object.entries(ToolboxManager._getKeywordsByTooltip()).filter(([text]) => tooltip.includes(text));
            texts.push(tooltip, ...keywords.map(([, words]) => words));
        }
        return texts.filter(Boolean).join(' ');
    };
    /**
     * Get the keywords of the tooltips: the message <X>_KEYWORDS completes the block whose tooltip is <X>_TOOLTIP.
     * @private
     * @static
     * @return {Object} keywords by tooltip text
     */
    static _getKeywordsByTooltip() {
        if (!ToolboxManager._keywordsByTooltip) {
            ToolboxManager._keywordsByTooltip = {};
            for (const key of Object.keys(Blockly.Msg).filter(key => key.endsWith('_KEYWORDS'))) {
                const tooltip = Blockly.Msg[key.replace(/_KEYWORDS$/, '_TOOLTIP')];
                if (typeof tooltip !== 'string') continue;
                const text = Blockly.utils.parsing.replaceMessageReferences(tooltip).split(Blockly.Tooltip.SEP).pop();
                ToolboxManager._keywordsByTooltip[text] = [ToolboxManager._keywordsByTooltip[text], Blockly.Msg[key]].filter(Boolean).join(' ');
            }
        }
        return ToolboxManager._keywordsByTooltip;
    };
    /**
     * Index the blocks of the toolbox when the browser is idle, so that the first search does not freeze the page.
     * Without requestIdleCallback (Safari), the blocks are indexed by the first search.
     * @private
     */
    _indexBlocksWhenIdle() {
        if (this._blocksIndexed || typeof requestIdleCallback === 'undefined') return;
        this._blocksIndexed = true;
        const types = (JSON.stringify(this._getToolboxTreeContent()).match(/<block type=\\"[^\\]+/g) || [])
            .map(block => block.slice('<block type=\\"'.length));
        const indexBlocks = (deadline) => {
            while (types.length && deadline.timeRemaining() > 0) ToolboxManager.getSearchText(types.pop());
            if (types.length) requestIdleCallback(indexBlocks);
        };
        requestIdleCallback(indexBlocks);
    };
    /**
     * Report a search without any result to Matomo, to know the words to add as keywords. Not sent where Matomo
     * identifies the user (LTI) nor in Capytale.
     * @private
     */
    _trackEmptySearch() {
        clearTimeout(this._emptySearchTimer);
        const hasResult = (items) => items.some(item => item.kind === 'block' || (item.contents && hasResult(item.contents)));
        if (!this.keyword.trim() || hasResult(this._getToolboxTreeContent())) return;
        if (typeof BlockExtensions !== 'undefined' && BlockExtensions.getSuggestions(this.keyword).length) return;
        if (typeof ltiVariables13 !== 'undefined' || typeof IS_CAPYTALE_CONTEXT !== 'undefined') return;
        const keyword = ToolboxManager.cleanString(this.keyword).trim().slice(0, 40);
        // Once the user has stopped typing.
        this._emptySearchTimer = setTimeout(() => window._paq?.push(['trackSiteSearch', keyword, INTERFACE_NAME, 0]), 2000);
    };
    /**
     * Get category and subcategory labels of a block.
     * @private
     * @param {boolean} hasLabel
     * @param {String} categoryId
     * @param {String} subcatLabel
     * @return {String} catText.
     */
    _getCategoryLabels(hasLabel, categoryId, subcatLabel) {
        const catText = Blockly.Msg["CATEGORY_" + categoryId.toUpperCase()];
        if (hasLabel && typeof subcatLabel === 'string') {
            if (subcatLabel.includes("BKY_")) {
                let subcatText = subcatLabel.split('BKY_')[1];
                subcatText = Blockly.Msg[subcatText.substring(0, subcatText.length - 1)];
                return catText + " " + subcatText;
            } else {
                return subcatLabel;
            }
        } else if (catText) {
            return catText;
        } else {
            return categoryId;
        }
    };
    /**
     * Update variant block types when using toolbox restriction tool.
     * @public
     * @param {Array<Blockly.BlockSvg>} blocksSvg
     * @return {Array<String>} restrictedBlockTypes.
     */
    updateVariantBlocks(blocksSVG) {
        let restrictedBlockTypes = blocksSVG.map(block => block.type);
        for (var i = 0; i < restrictedBlockTypes.length; i++) {
            const variantBlock = this._variantBlockTypes.find(obj => obj.type === restrictedBlockTypes[i]);
            if (variantBlock) {
                restrictedBlockTypes[i] = variantBlock.getVariant(blocksSVG[i])
            }
        }
        return restrictedBlockTypes;
    };
    /**
     * Check if variant block is present in current toolbox.
     * @public
     * @param {Array<Blockly.BlockSvg>} blocksSvg
     * @return {boolean} isVariantInToolbox
     */
    isVariantInToolbox(blockSVG) {
        let isVariantInToolbox = false;
        const toolboxBlocks = Main.getToolboxManager()._getToolboxTreeContent();
        for (var cat = 0; cat < toolboxBlocks.length; cat++) {
            const content = toolboxBlocks[cat].contents;
            if (content) {
                isVariantInToolbox = content.find(block => block.blockxml && (block.blockxml.includes(blockSVG.type) && block.blockxml.includes(blockSVG.getField('OP').value_)));
                if (isVariantInToolbox) {
                    return true;
                }
            }
        }
    };
    /**
     * Clean string for research.
     * @static
     * @param {String} text
     * @return {String}
     */
    static cleanString(text) {
        return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    };
    /**
     * Get toolbox definition by the mode.
     * @static
     * @param {String} mode
     * @returns {Object} toolbox
     */
    static toolboxDefined(mode) {
        if (typeof TOOLBOXES !== 'undefined') {
            return TOOLBOXES.find(obj => obj.id === mode);
        }
    };
    /**
     * Check if toolbox content has to be added switching boards.
     * @static
     * @param {Object} category
     * @returns {boolean} hasToBeAdded
     */
    static hasToBeAdded(obj) {
        if (INTERFACE_NAME === 'web') return true;
        if (obj && obj.onlyBoards) {
            const currentBoard = Blockly.Constants.getSelectedBoard();
            if (Array.isArray(obj.onlyBoards) && obj.onlyBoards.includes(currentBoard)) {
                return true;
            }
            if (typeof obj.onlyBoards === 'string' && obj.onlyBoards === currentBoard) {
                return true;
            }
        } else {
            return true;
        }
    };
    static DB_ = {
        Set: {
            valueInput: function (name, content) {
                return '<value name="' + name + '">' + content + '</value>';
            },
            text: function (name, value = '') {
                return this.valueInput(name, '<shadow type="text"><field name="TEXT">' + value + '</field></shadow>');
            },
            number: function (name, value, isBlock = false) {
                if (value == undefined) {
                    return this.valueInput(name, '<shadow type="math_number"></shadow>');
                } else {
                    return this.valueInput(name, '<' + (isBlock ? 'block' : 'shadow') + ' type="math_number">' + this.field("NUM", value) + '</' + (isBlock ? 'block' : 'shadow') + '>');
                }
            },
            // angle with a dial (0 to 359)
            angle: function (name = "ANGLE", value = 90) {
                return this.valueInput(name, '<shadow type="math_angle">' + this.field("ANGLE", value) + '</shadow>');
            },
            // angle of a servo with a half dial (0 to 180)
            servoAngle: function (name = "ANGLE", value = 90) {
                return this.valueInput(name, '<shadow type="math_servo_angle">' + this.field("ANGLE", value) + '</shadow>');
            },
            variable: function (name, varName = 'variable') {
                return this.valueInput(name, '<block type="variables_get">' + this.field("VAR", varName) + '</block>');
            },
            state: function () {
                return this.valueInput("STATE", '<shadow type="io_digital_signal"></shadow>');
            },
            list: function (name, n, values) {
                return this.valueInput(name, '<block type="lists_create_with"><mutation items="' + n + '"></mutation>' + values + '</block>');
            },
            colour_picker: function (color, name = "COLOR") {
                if (color == undefined) {
                    return this.valueInput(name, '<block type="colour_picker"></block>');
                } else {
                    return this.valueInput(name, '<block type="colour_picker">' + this.field("COLOUR", color) + '</block>');
                }
            },
            colour_rgb: function (name, r = 255, g = 255, b = 255) {
                return this.valueInput(name, '<block type="colour_rgb">' + this.number("RED", r) + this.number("GREEN", g) + this.number("BLUE", b) + '</block>');
            },
            field: function (name, value) {
                return '<field name="' + name + '">' + value + '</field>';
            },
            // for TI-83
            chartData: function (name, label, value) {
                return this.valueInput(name, '<block type="ce_chart_dataChart">' + this.text("LABEL", label) + this.number("VALUE", value) + '</block>');
            },
            // for lets start coding
            pin: function (type) {
                return this.valueInput("PIN", '<shadow type="io_' + type + 'Pin"></shadow>');
            }
        }
    };
}

Object.assign(ToolboxManager.DB_, typeof TOOLBOXES_BLOCKS_CONTENT !== 'undefined' ? TOOLBOXES_BLOCKS_CONTENT : {});