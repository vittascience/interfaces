/**
 * Vittascience customisations of the Blockly core.
 *
 * These overrides used to be edited directly inside blockly_compressed.js.
 * They are kept here so that the core can stay the pristine upstream build,
 * and must be loaded right after blockly_compressed.js.
 */

// --- Colour field ---
// Blockly 11 moved the colour field out of the core into the @blockly/field-colour
// plugin (field_colour_compressed.js, loaded before this file). Blockly.FieldColour is
// kept as the interfaces' colour field; as with the core field of Blockly <= 10, the
// palette can be set for every colour field with Blockly.FieldColour.COLOURS, TITLES
// and COLUMNS.
if (!Blockly.FieldColour && window.FieldColour) {
  Blockly.FieldColour = class extends window.FieldColour {
    constructor(value, validator, config) {
      // The palette is given through the config, so that it is set before the value
      // (since @blockly/field-colour 6 the field is a dropdown, and changing its options
      // afterwards resets a value that is not one of them).
      var defaults = Blockly.FieldColour;
      if (value !== Blockly.Field.SKIP_SETUP) {
        config = Object.assign({}, config);
        if (!config.colourOptions && defaults.COLOURS) {
          config.colourOptions = defaults.COLOURS;
          config.colourTitles = config.colourTitles || defaults.TITLES;
        }
        if (!config.columns && defaults.COLUMNS) {
          config.columns = defaults.COLUMNS;
        }
      }
      super(value, validator, config);
    }
  };
  Blockly.fieldRegistry.register("field_colour", Blockly.FieldColour);
}

// --- Code generators ---
// Since Blockly 11, valueToCode and statementToCode throw when the input does not
// exist. Many generators read inputs that only exist for some mutations (they relied
// on getting an empty string, as up to Blockly 10): that behaviour is kept.
["valueToCode", "statementToCode"].forEach(function (name) {
  var toCode = Blockly.CodeGenerator.prototype[name];
  Blockly.CodeGenerator.prototype[name] = function (block, inputName) {
    if (!block.getInput(inputName)) {
      return "";
    }
    return toCode.apply(this, arguments);
  };
});

// --- Zoom options: "screenshot" option (zoom: {screenshot: true}) ---
(function () {
  var parseZoomOptions = Blockly.Options.parseZoomOptions;
  Blockly.Options.parseZoomOptions = function (options) {
    var zoomOptions = parseZoomOptions.call(this, options);
    var zoom = options.zoom || {};
    zoomOptions.screenshot = zoom.screenshot === undefined ? false : !!zoom.screenshot;
    return zoomOptions;
  };
})();

// --- Tooltip: "<image url>" + Blockly.Tooltip.SEP + "<text>" shows the image above the text ---
Blockly.Tooltip.SEP = "&&SEPARATOR&&";
(function () {
  var renderImage = function (div, text) {
    var parts = text.split(Blockly.Tooltip.SEP);
    if (parts.length > 1) {
      div.innerHTML = "<div style='text-align: center'> <img height='145' src=" + parts[0] + ">";
    }
    return parts.slice(parts.length > 1 ? 1 : 0).join(Blockly.Tooltip.SEP);
  };
  // The tooltip content is rendered here (image, then the wrapped text).
  Blockly.Tooltip.setCustomTooltip(function (div, element) {
    var tip = Blockly.Tooltip.getTooltipOfObject(element);
    tip = Blockly.utils.string.wrap(renderImage(div, tip), Blockly.Tooltip.LIMIT);
    tip.split("\n").forEach(function (line) {
      var lineDiv = document.createElement("div");
      lineDiv.appendChild(document.createTextNode(line));
      div.appendChild(lineDiv);
    });
  });
})();
// Block tooltips themselves keep the separator: the interfaces read it through block.getTooltip().

// --- Touch screens: no hover, so the tooltip of a block is in its context menu (long press), "Description" ---
(function () {
  if (!Blockly.ContextMenuRegistry || !Blockly.Tooltip.getTooltipOfObject) return;
  // the menu was opened with a finger or a pen (the mouse has the hover tooltip)
  var pointerType = "mouse";
  document.addEventListener("pointerdown", function (e) { pointerType = e.pointerType; }, true);
  var bubble = null;
  var hide = function () {
    if (!bubble) return;
    bubble.remove();
    bubble = null;
    document.removeEventListener("pointerdown", hide, true);
    document.removeEventListener("keydown", onKey, true);
  };
  var onKey = function (e) { if (e.key === "Escape") hide(); };
  var tooltipOf = function (block) {
    var tip = Blockly.Tooltip.getTooltipOfObject(block);
    return typeof tip === "string" ? tip : "";
  };
  Blockly.ContextMenuRegistry.registry.register({
    id: "vittaBlockTooltip",
    scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
    weight: -10,
    displayText: function () {
      return typeof i18next !== "undefined" ? i18next.t("code.blockly.label.description") : "Description";
    },
    preconditionFn: function (scope) {
      return pointerType !== "mouse" && scope.block && tooltipOf(scope.block) ? "enabled" : "hidden";
    },
    callback: function (scope) {
      hide();
      var rect = scope.block.getSvgRoot().getBoundingClientRect();
      bubble = document.createElement("div");
      bubble.className = "blocklyTooltipDiv vitta-touch-tooltip";
      bubble.setAttribute("role", "tooltip");
      // same content as the hover tooltip (image, then the text)
      var render = Blockly.Tooltip.getCustomTooltip && Blockly.Tooltip.getCustomTooltip();
      if (render) render(bubble, scope.block);
      else bubble.textContent = tooltipOf(scope.block);
      bubble.style.cssText = "display: block; opacity: 1; position: fixed; max-width: min(360px, 90vw); left: 0; top: 0;";
      document.body.appendChild(bubble);
      // under the block, or above it when there is no room, inside the window (again once the image is loaded)
      var tip = bubble;
      var place = function () {
        var width = tip.offsetWidth, height = tip.offsetHeight;
        var top = rect.bottom + 8 + height > window.innerHeight ? rect.top - 8 - height : rect.bottom + 8;
        tip.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) + "px";
        tip.style.top = Math.max(8, top) + "px";
      };
      place();
      bubble.querySelectorAll("img").forEach(function (img) { img.addEventListener("load", place); });
      // closed by the next touch anywhere, or Esc
      setTimeout(function () {
        document.addEventListener("pointerdown", hide, true);
        document.addEventListener("keydown", onKey, true);
      });
    }
  });
})();

// --- Categories with subcategories: opened and closed smoothly ---
// The core only switches the display of the subcategories container, and the toolbox takes at once
// the width of its widest open row: the workspace jumped sideways. Here, at the same pace:
// - the height and opacity of the subcategories are animated,
// - the toolbox width goes from its width before to its width after, and the workspace (and an open
//   flyout) follows it at every frame. Only the workspace is moved during the animation (cheap):
//   Blockly resizes it once, at the end.
// The expanded state changes at once, as in the core, so a click during the animation reverses it.
(function () {
  var setExpanded = Blockly.CollapsibleToolboxCategory.prototype.setExpanded;

  // Natural toolbox width (no inline width), with the given display for the subcategories container
  function naturalWidth(toolboxDiv, subcategoriesDiv, display) {
    var width = toolboxDiv.style.width, shown = subcategoriesDiv.style.display;
    toolboxDiv.style.width = '';
    subcategoriesDiv.style.display = display;
    var natural = toolboxDiv.getBoundingClientRect().width;
    toolboxDiv.style.width = width;
    subcategoriesDiv.style.display = shown;
    return natural;
  }

  // The workspace (and an open flyout) placed after the toolbox, as handleToolboxItemResize does,
  // without resizing the workspace
  function followToolbox(toolbox) {
    var workspace = toolbox.getWorkspace();
    var flyout = toolbox.getFlyout();
    var width = toolbox.HtmlDiv.getBoundingClientRect().width;
    workspace.translate(workspace.scrollX + width + (flyout && !flyout.autoClose ? flyout.getWidth() : 0), workspace.scrollY);
    // Width kept by the toolbox (getWidth, read to place the flyout) and the flyout itself
    if (flyout && flyout.isVisible()) toolbox.position();
  }

  // A category closed while the toolbox is scrolled: its content gets shorter, and the browser brought the scroll
  // back, the rows above (the clicked one too) sliding down under the pointer. An empty space at the bottom of the
  // toolbox keeps the scroll during the animation, and shrinks without any jump when the toolbox is scrolled up or
  // a category is opened.
  function bottomSpace(toolboxDiv) {
    var space = toolboxDiv.vittaBottomSpace;
    if (!space) {
      space = toolboxDiv.vittaBottomSpace = document.createElement('div');
      space.className = 'vittaToolboxBottomSpace';
      toolboxDiv.addEventListener('scroll', function () { fitBottomSpace(toolboxDiv); });
    }
    if (space.parentNode !== toolboxDiv || space.nextSibling) toolboxDiv.appendChild(space);
    return space;
  }
  // Space needed to keep the scroll position given (only what the content is missing)
  function fitBottomSpace(toolboxDiv, scrollTop) {
    var space = toolboxDiv.vittaBottomSpace;
    if (!space) return;
    var top = scrollTop === undefined ? toolboxDiv.scrollTop : scrollTop;
    var content = toolboxDiv.scrollHeight - space.offsetHeight;
    var needed = Math.max(0, Math.ceil(top + toolboxDiv.clientHeight - content));
    // only shrinks, except while an animation keeps the scroll
    if (scrollTop !== undefined || needed < space.offsetHeight) space.style.height = needed + 'px';
    if (scrollTop !== undefined) toolboxDiv.scrollTop = scrollTop;
  }
  function keepScroll(toolboxDiv, animation, scrollTop) {
    bottomSpace(toolboxDiv);
    var frame = function () {
      fitBottomSpace(toolboxDiv, scrollTop);
      if (animation.playState === 'running') requestAnimationFrame(frame);
    };
    frame();
  }

  Blockly.CollapsibleToolboxCategory.prototype.setExpanded = function (isExpanded) {
    var div = this.subcategoriesDiv_;
    var toolbox = this.parentToolbox_;
    var toolboxDiv = toolbox && toolbox.HtmlDiv;
    // One category open at a time (constant SINGLE_EXPANDED_CATEGORY of the interface): the open sibling categories are closed
    // with the same animation as a click, while this one opens. Only once the toolbox is shown: not when it is built.
    if (isExpanded && !this.expanded_ && div && div.isConnected && toolboxDiv &&
        typeof SINGLE_EXPANDED_CATEGORY !== 'undefined' && SINGLE_EXPANDED_CATEGORY) {
      var opened = this;
      toolbox.getToolboxItems().forEach(function (item) {
        if (item !== opened && item.isCollapsible() && item.isExpanded() && item.getParent() === opened.getParent()) {
          item.setExpanded(false);
        }
      });
    }
    if (this.expanded_ === isExpanded || !div || !div.animate || !div.isConnected || !toolboxDiv ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return setExpanded.call(this, isExpanded);
    }
    var from = div.style.display === 'none' ? 0 : div.getBoundingClientRect().height;
    var widthFrom = toolboxDiv.getBoundingClientRect().width;
    // read before the core hides the subcategories (the browser then brings the scroll back)
    var scrollTop = toolboxDiv.scrollTop;
    if (div.vittaAnimation) div.vittaAnimation.cancel();
    if (toolboxDiv.vittaAnimation) toolboxDiv.vittaAnimation.cancel();
    // The core resizes the workspace for the toolbox: done at the end of the animation instead
    toolboxDiv.style.width = widthFrom + 'px';
    setExpanded.call(this, isExpanded);
    var widthTo = naturalWidth(toolboxDiv, div, isExpanded ? 'block' : 'none');
    div.style.display = 'block';
    var to = isExpanded ? div.scrollHeight : 0;
    var category = this;
    div.style.overflow = 'hidden';
    // Opening: decelerates, the subcategories fade in while sliding a little downwards.
    // Closing: shorter, eased at both ends, the content fades out before the end of the fold
    // (no half cut rows in the last pixels).
    var distance = Math.max(Math.abs(to - from), Math.abs(widthTo - widthFrom) * 2);
    var timing = {
      duration: isExpanded ? Math.min(320, 200 + distance / 6) : Math.min(260, 170 + distance / 8),
      easing: isExpanded ? 'cubic-bezier(0.33, 1, 0.68, 1)' : 'cubic-bezier(0.65, 0, 0.35, 1)'
    };
    var animation = div.vittaAnimation = div.animate(isExpanded ? [
      { height: from + 'px', opacity: 0, transform: 'translateY(-6px)' },
      { opacity: 1, transform: 'translateY(0)', offset: 0.7 },
      { height: to + 'px', opacity: 1, transform: 'translateY(0)' }
    ] : [
      { height: from + 'px', opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-6px)', offset: 0.6 },
      { height: to + 'px', opacity: 0, transform: 'translateY(-6px)' }
    ], timing);
    keepScroll(toolboxDiv, animation, scrollTop);
    var resize = Math.round(widthTo) !== Math.round(widthFrom) && !toolboxDiv.classList.contains('blocklyToolboxDiv-small');
    var toolboxAnimation = resize ? toolboxDiv.vittaAnimation = toolboxDiv.animate(
      [{ width: widthFrom + 'px' }, { width: widthTo + 'px' }], timing) : null;
    var left = toolbox.toolboxPosition === Blockly.utils.toolbox.Position.LEFT;
    var frame = function () {
      if (!toolboxAnimation || toolboxAnimation.playState !== 'running') return;
      if (left) followToolbox(toolbox);
      requestAnimationFrame(frame);
    };
    if (resize) requestAnimationFrame(frame);
    toolboxDiv.style.width = '';
    animation.onfinish = function () {
      div.vittaAnimation = null;
      div.style.overflow = '';
      if (!category.expanded_) div.style.display = 'none';
      // closed together with another category opening (SINGLE_EXPANDED_CATEGORY) after the end of its width animation
      if (!toolboxDiv.vittaAnimation) toolbox.handleToolboxItemResize();
    };
    var end = function () {
      if (toolboxAnimation && toolboxDiv.vittaAnimation !== toolboxAnimation) return;
      toolboxDiv.vittaAnimation = null;
      toolbox.handleToolboxItemResize();
    };
    if (toolboxAnimation) toolboxAnimation.onfinish = end; else end();
  };
})();

// Toolbox: a category is selected on click (pointer released without scrolling), not as soon as the pointer is down,
// which opened a category at each scroll of the toolbox with the finger on mobile.
// mouseDown stays true until the next key pressed: the focus given by the pointer doesn't select the category (only
// the keyboard focus does), otherwise the click would unselect it. The moment of this focus depends on the browser
// (on pointerdown with a mouse, after pointerup with the finger, after the click on iPad: a closed category opened
// again). The key is listened to on capture, before the shortcuts of Blockly that move the focus.
var vittaCategoryNodeFocus = Blockly.ToolboxCategory.prototype.onNodeFocus;
Blockly.ToolboxCategory.prototype.onNodeFocus = function () {
  if (this.getParentToolbox().mouseDown) return Blockly.ToolboxItem.prototype.onNodeFocus.call(this);
  return vittaCategoryNodeFocus.call(this);
};
Blockly.Toolbox.prototype.attachEvents_ = function (container, contentsContainer) {
  document.addEventListener('keydown', () => { this.mouseDown = false; }, true);
  this.boundEvents_.push(
    Blockly.browserEvents.bind(container, 'pointerdown', this, function () { this.mouseDown = true; }),
    Blockly.browserEvents.bind(container, 'click', this, this.onClick_),
    Blockly.browserEvents.conditionalBind(contentsContainer, 'keydown', this, this.onKeyDown_, false)
  );
};

// Toolbox: Enter opens or closes the subcategories of the selected category, like a click (Blockly only uses the
// left and right arrows). Not in the search input.
var vittaToolboxKeyDown = Blockly.Toolbox.prototype.onKeyDown_;
Blockly.Toolbox.prototype.onKeyDown_ = function (e) {
  var item = this.getSelectedItem();
  if (e.key === 'Enter' && e.target.tagName !== 'INPUT' && item && item.isCollapsible && item.isCollapsible()) {
    item.toggleExpanded();
    e.preventDefault();
    e.stopPropagation();
    return;
  }
  return vittaToolboxKeyDown.call(this, e);
};

// Flyout: with the finger, a drag along the flyout (within 20° of vertical for a vertical flyout) scrolls it instead of
// taking the block out, as before Blockly 12 (dragAngleRange_ of 70°): otherwise the flyout could only be scrolled
// between the blocks, and the toolbox closed as soon as a block was touched.
var vittaGestureUpdateIsDragging = Blockly.Gesture.prototype.updateIsDragging;
Blockly.Gesture.prototype.updateIsDragging = function (e) {
  if (this.flyout && !this.calledUpdateIsDragging && e && e.pointerType === 'touch' && this.flyout.isScrollable()) {
    var delta = this.currentDragDeltaXY;
    var horizontal = this.flyout instanceof Blockly.HorizontalFlyout;
    var along = Math.abs(horizontal ? delta.x : delta.y);
    var across = Math.abs(horizontal ? delta.y : delta.x);
    if (along > across * Math.tan(70 * Math.PI / 180)) {
      this.calledUpdateIsDragging = true;
      this.updateIsDraggingWorkspace();
      return;
    }
  }
  return vittaGestureUpdateIsDragging.call(this, e);
};

// Variables category: "create variable" button followed by Blockly.Variables.flyoutCategoryBlocks.
Blockly.Variables.flyoutCategory = function (workspace) {
  var button = document.createElement("button");
  button.setAttribute("text", "%{BKY_NEW_VARIABLE}");
  button.setAttribute("callbackKey", "CREATE_VARIABLE");
  workspace.registerButtonCallback("CREATE_VARIABLE", function (button) {
    var targetWorkspace = button.getTargetWorkspace();
    var toolbox = targetWorkspace.getToolbox();
    var category = toolbox && toolbox.getSelectedItem();
    // The name prompt closes the flyout: open the category again to use the new variable right away.
    Blockly.Variables.createVariableButtonHandler(targetWorkspace, function (name) {
      if (name && category && toolbox.getSelectedItem() !== category) toolbox.setSelectedItem(category);
    });
  });
  return [button].concat(Blockly.Variables.flyoutCategoryBlocks(workspace));
};

(function () {
  var flyoutCategory = Blockly.Procedures.flyoutCategory;
  Blockly.Procedures.flyoutCategory = function (workspace) {
    // Blockly <= 12 returns XML elements, Blockly 13 returns JSON flyout items.
    var items = flyoutCategory.call(this, workspace, true);
    var isXml = items.length > 0 && typeof items[0].getAttribute === "function";
    var typeOf = function (item) {
      return isXml ? item.getAttribute("type") : item.type;
    };
    var setGap = function (item, gap) {
      if (isXml) {
        item.setAttribute("gap", gap);
      } else {
        item.gap = gap;
      }
    };
    var createBlock = function (type) {
      if (!isXml) {
        return { kind: "block", type: type, gap: 16 };
      }
      var block = Blockly.utils.xml.createElement("block");
      block.setAttribute("type", type);
      block.setAttribute("gap", 16);
      return block;
    };
    // Definition blocks come first, followed by the call blocks.
    var definitions = 0;
    while (definitions < items.length &&
        ["procedures_defnoreturn", "procedures_defreturn", "procedures_ifreturn"].indexOf(typeOf(items[definitions])) !== -1) {
      definitions++;
    }
    var ifReturn = -1;
    for (var i = 0; i < definitions; i++) {
      if (typeOf(items[i]) === "procedures_ifreturn") {
        ifReturn = i;
      }
    }
    var head = items.slice(0, definitions);
    if (Blockly.Blocks.procedures_simple_return) {
      head.splice(ifReturn === -1 ? head.length : ifReturn, 0, createBlock("procedures_simple_return"));
    }
    if (Blockly.Blocks.procedures_lambda) {
      head.push(createBlock("procedures_lambda"));
    }
    head.forEach(function (item) {
      setGap(item, 16);
    });
    if (head.length) {
      setGap(head[head.length - 1], 24);
    }
    return head.concat(items.slice(definitions));
  };
})();

Blockly.Variables.flyoutCategoryBlocks = function (workspace) {
  var variables = workspace.getVariableMap().getVariablesOfType("");
  var blocks = [];

  if (variables.length > 0) {
    var lastVariable = variables[variables.length - 1];

    // Bloc pour définir une variable
    if (Blockly.Blocks.variables_set) {
      var block = Blockly.utils.xml.createElement("block");
      block.setAttribute("type", "variables_set");
      block.setAttribute("gap", 12);
      block.appendChild(Blockly.Variables.generateVariableFieldDom(lastVariable));

      if (Blockly.Blocks.math_number) {
        var value = Blockly.utils.xml.textToDom('<value name="VALUE"><shadow type="math_number"><field name="NUM">0</field></shadow></value>');
        block.appendChild(value);
      }

      blocks.push(block);

      block = Blockly.utils.xml.createElement("block");
      block.setAttribute("type", "variables_set");
      block.setAttribute("gap", 12);
      block.appendChild(Blockly.Variables.generateVariableFieldDom(lastVariable));

      if (Blockly.Blocks.text) {
        var textValue = Blockly.utils.xml.textToDom('<value name="VALUE"><shadow type="text"><field name="TEXT"></field></shadow></value>');
        block.appendChild(textValue);
      }

      blocks.push(block);
    }

    // Bloc pour incrémenter une variable
    if (Blockly.Blocks.variables_increment) {
      var incrementBlock = Blockly.utils.xml.createElement("block");
      incrementBlock.setAttribute("type", "variables_increment");
      incrementBlock.setAttribute("gap", Blockly.Blocks.variables_force_type ? 12 : 24);
      incrementBlock.appendChild(Blockly.Variables.generateVariableFieldDom(lastVariable));

      if (Blockly.Blocks.math_number) {
        var deltaValue = Blockly.utils.xml.textToDom('<value name="DELTA"><shadow type="math_number"><field name="NUM">1</field></shadow></value>');
        incrementBlock.appendChild(deltaValue);
      }

      blocks.push(incrementBlock);
    }

    // Blocs pour définir une variable globale
    if (Blockly.Blocks.variables_global && !['arduino', 'mbot', 'letsstartcoding'].includes(String(INTERFACE_NAME).toLowerCase())) {
      var globalVarBlock = Blockly.utils.xml.createElement("block");
      globalVarBlock.setAttribute("type", "variables_global");
      globalVarBlock.setAttribute("gap", 12);
      globalVarBlock.appendChild(Blockly.Variables.generateVariableFieldDom(lastVariable));
      blocks.push(globalVarBlock);
    }

    // Bloc pour forcer le type d'une variable
    if (Blockly.Blocks.variables_force_type) {
      var forceTypeBlock = Blockly.utils.xml.createElement("block");
      forceTypeBlock.setAttribute("type", "variables_force_type");
      forceTypeBlock.setAttribute("gap", Blockly.Blocks.variables_type_of ? 12 : 24);

      if (Blockly.Blocks.text) {
        var forceTypeValue = Blockly.utils.xml.textToDom('<value name="VALUE"><shadow type="math_number"><field name="NUM">0</field></shadow></value>');
        forceTypeBlock.appendChild(forceTypeValue);
      }

      blocks.push(forceTypeBlock);
    }

    // Bloc pour obtenir le type d'une variable
    if (Blockly.Blocks.variables_type_of) {
      var typeOfBlock = Blockly.utils.xml.createElement("block");
      typeOfBlock.setAttribute("type", "variables_type_of");
      typeOfBlock.setAttribute("gap", 24);
      typeOfBlock.appendChild(Blockly.Variables.generateVariableFieldDom(lastVariable));
      blocks.push(typeOfBlock);
    }

    // Blocs pour obtenir une variable
    if (Blockly.Blocks.variables_get) {
      variables.sort(Blockly.Variables.compareByName);

      for (var i = 0; i < variables.length; i++) {
        var getBlock = Blockly.utils.xml.createElement("block");
        getBlock.setAttribute("type", "variables_get");
        getBlock.setAttribute("gap", 8);
        getBlock.appendChild(Blockly.Variables.generateVariableFieldDom(variables[i]));
        blocks.push(getBlock);
      }
    }
  }
  return blocks;
};

// --- Static typing (Blockly.Type / Blockly.Types / Blockly.StaticTyping) ---
Blockly.Type=function(a){if(void 0===a.typeId||void 0===a.typeMsgName||void 0===a.compatibleTypes)throw Error("Creating a Type requires the following format:\n{\n  typeId: string,\n  typeMsgName: Blockly.Msg string member var name to\n               identify the translatable Type name.\n  compatibleTypes: [Blockly.Type,]\n}");if(!Array.isArray(a.compatibleTypes))throw Error("The compatible types for a Blockly Types needs to be an array of Blockly.Type items.");this.typeId=a.typeId;this.typeMsgName_=
a.typeMsgName;this.compatibleTypes_=a.compatibleTypes;this.compatibleTypes_.push(this);this.generatedCheckList_=[];this.generateCheckList_()};
Object.defineProperty(Blockly.Type.prototype,"typeName",{get:function(){return Blockly.Msg[this.typeMsgName_]||this.typeId},set:function(a){console.warn('"Blockly.Type" property "typeName" is not allowed to be set.')}});
Object.defineProperty(Blockly.Type.prototype,"output",{get:function(){return this.typeId},set:function(a){console.warn('"Blockly.Type" property "output" is not allowed to be set.')}});
Object.defineProperty(Blockly.Type.prototype,"checkList",{get:function(){return this.generatedCheckList_},set:function(a){console.warn('"Blockly.Type" property "check" is not allowed to be set.')}});
Blockly.Type.prototype.generateCheckList_=function(a){this.generatedCheckList_=[];for(a=0;a<this.compatibleTypes_.length;a++){for(var b=!0,c=0;c<this.generatedCheckList_.length;c++)this.generatedCheckList_[c]===this.compatibleTypes_[a].typeId&&(b=!1);b&&this.generatedCheckList_.push(this.compatibleTypes_[a].typeId)}};
Blockly.Type.prototype.addCompatibleType=function(a){if(!(a&&a.constructor&&a instanceof Blockly.Type))throw Error("To add a compatible type to "+this.typeId+" provide a Blockly.Type object.");this.compatibleTypes_.push(a);this.generateCheckList_()};
Blockly.Type.prototype.addCompatibleTypes=function(a){if(!Array.isArray(a))throw Error("To add compatible types to the Blockly Type "+this.typeId+" provide an array of Blockly.Type items.");for(var b=0;b<a.length;b++){if(!(a[b]&&a[b].constructor&&a[b]instanceof Blockly.Type))throw Error("To add a compatible type to "+this.typeId+" you must point to a Blockly.Type object.");this.compatibleTypes_.push(a[b])}this.generateCheckList_()};
Blockly.Types={};
Blockly.Types.CHARACTER=new Blockly.Type({typeId:"Character",typeMsgName:"ARD_TYPE_CHAR",compatibleTypes:[]});
Blockly.Types.TEXT=new Blockly.Type({typeId:"String",typeMsgName:"ARD_TYPE_TEXT",compatibleTypes:[Blockly.Types.CHARACTER]});
Blockly.Types.BOOLEAN=new Blockly.Type({typeId:"Boolean",typeMsgName:"ARD_TYPE_BOOL",compatibleTypes:[]});
Blockly.Types.SHORT_NUMBER=new Blockly.Type({typeId:"Short Number",typeMsgName:"ARD_TYPE_SHORT",compatibleTypes:[]});
Blockly.Types.NUMBER=new Blockly.Type({typeId:"Number",typeMsgName:"ARD_TYPE_NUMBER",compatibleTypes:[]});
Blockly.Types.LARGE_NUMBER=new Blockly.Type({typeId:"Large Number",typeMsgName:"ARD_TYPE_LONG",compatibleTypes:[]});
Blockly.Types.DECIMAL=new Blockly.Type({typeId:"Decimal",typeMsgName:"ARD_TYPE_DECIMAL",compatibleTypes:[]});
Blockly.Types.ARRAY=new Blockly.Type({typeId:"Array",typeMsgName:"ARD_TYPE_ARRAY",compatibleTypes:[]});
Blockly.Types.NULL=new Blockly.Type({typeId:"Null",typeMsgName:"ARD_TYPE_NULL",compatibleTypes:[]});
Blockly.Types.UNDEF=new Blockly.Type({typeId:"Undefined",typeMsgName:"ARD_TYPE_UNDEF",compatibleTypes:[]});
Blockly.Types.CHILD_BLOCK_MISSING=new Blockly.Type({typeId:"ChildBlockMissing",typeMsgName:"ARD_TYPE_CHILDBLOCKMISSING",compatibleTypes:[]});
Blockly.Types.NUMBER.addCompatibleTypes([Blockly.Types.BOOLEAN,Blockly.Types.SHORT_NUMBER,Blockly.Types.LARGE_NUMBER]);
Blockly.Types.SHORT_NUMBER.addCompatibleTypes([Blockly.Types.BOOLEAN,Blockly.Types.NUMBER,Blockly.Types.LARGE_NUMBER,Blockly.Types.DECIMAL]);
Blockly.Types.LARGE_NUMBER.addCompatibleTypes([Blockly.Types.BOOLEAN,Blockly.Types.SHORT_NUMBER,Blockly.Types.NUMBER,Blockly.Types.DECIMAL]);
Blockly.Types.DECIMAL.addCompatibleTypes([Blockly.Types.BOOLEAN,Blockly.Types.SHORT_NUMBER,Blockly.Types.NUMBER,Blockly.Types.LARGE_NUMBER]);
Blockly.Types.addType=function(a,b,c){var d=a.toUpperCase().replace(/ /g,"_");if(void 0!==Blockly.Types[d])throw"The Blockly type "+d+" already exists.";Blockly.Types[d]=new Blockly.Type({typeId:a,typeName:b,compatibleTypes:c})};
Blockly.Types.getValidTypeArray=function(){var a=[],b;for(b in Blockly.Types)"UNDEF"===b||"CHILD_BLOCK_MISSING"===b||"NULL"===b||"ARRAY"===b||"function"===typeof Blockly.Types[b]||Blockly.Types[b]instanceof RegExp||a.push([Blockly.Types[b].typeName,b]);return a};
Blockly.Types.getTypeWithId=function(a){for(var b in Blockly.Types)if(a==Blockly.Types[b].typeId)return Blockly.Types[b];throw"type with id '"+a+"' is not defined in Blockly.Types \n\t at Blockly.Types.getTypeWithId()";};
Blockly.Types.getChildBlockType=function(a){return a?a.getBlockType?a.getBlockType():a.getVarType?a.getVarType():a.outputConnection&&a.outputConnection.getCheck()?Blockly.Types.getTypeWithId(a.outputConnection.getCheck()[0]):Blockly.Types.CHILD_BLOCK_MISSING:Blockly.Types.CHILD_BLOCK_MISSING};
Blockly.Types.regExpInt_=new RegExp(/^-?\d+$/);
Blockly.Types.regExpFloat_=new RegExp(/^-?[0-9]*[.][0-9]+$/);
Blockly.Types.identifyNumber=function(a){return Blockly.Types.regExpInt_.test(a)?(a=parseInt(a),isNaN(a)?Blockly.Types.NULL:32767<a||-32768>a?Blockly.Types.LARGE_NUMBER:Blockly.Types.NUMBER):Blockly.Types.regExpFloat_.test(a)?Blockly.Types.DECIMAL:Blockly.Types.NULL};
Blockly.StaticTyping=function(){this.varTypeDict=Object.create(null);this.pendingVarTypeDict=Object.create(null);this.functionVars=Object.create(null);this.listVars=Object.create(null)};
Blockly.StaticTyping.prototype.collectVarsWithTypes=function(a){this.varTypeDict=Object.create(null);this.pendingVarTypeDict=Object.create(null);a=Blockly.StaticTyping.getAllStatementsOrdered(a);for(var b=0;b<a.length;b++)for(var c=Blockly.StaticTyping.getBlockVars(a[b]),d=0;d<c.length;d++){var e=c[d][0],f=c[d][1];Array.isArray(f)&&(this.varTypeDict[f[1]]?f=this.varTypeDict[f[1]]:(Array.isArray(this.pendingVarTypeDict[f[1]])?this.pendingVarTypeDict[f[1]].push(e):this.pendingVarTypeDict[f[1]]=[e],
f=Blockly.Types.UNDEF));this.assignTypeToVars(a[b],e,f)}return this.varTypeDict};
Blockly.StaticTyping.prototype.collectProcedures=function(a){this.functionVars=Object.create(null);a=Blockly.StaticTyping.getAllStatementsOrdered(a);for(var b=0;b<a.length;b++)if(a[b].getProcedureDef){var c=a[b].getProcedureDef();this.functionVars[c[0]]=c}return this.functionVars};
Blockly.StaticTyping.getProcedureVarType=function(a,b){a=Blockly.StaticTyping.prototype.collectProcedures(a);for(var c in a){var d=a[c][3],e;for(e in d)if(e==b)return d[e]}return null};
Blockly.StaticTyping.prototype.collectListsId=function(a){this.listVars=Object.create(null);for(var b=Blockly.StaticTyping.getAllStatementsOrdered(a),c=0;c<b.length;c++)for(var d=Blockly.StaticTyping.getBlockVars(b[c]),e=0;e<d.length;e++){var f=d[e][0];if("variables_set"==b[c].type){var g=a.getVariableMap().getVariableById(f).name,h=b[c].childBlocks_[0],k=b[c].getVarName();k==g&&(this.listVars[f]=!h||"lists_create_with"!=h.type&&"lists_repeat"!=h.type?null:k)}else this.listVars[f]=null}return this.listVars};
Blockly.StaticTyping.getAllStatementsOrdered=function(a){if(!a.getTopBlocks)throw"Not a valid workspace: "+a;var b=function(e){var f,g=[];do{g.push(e);var h=e.nextConnection;var k=e.getConnections_();e=null;for(var l=0;l<k.length;l++)k[l].type==Blockly.NEXT_STATEMENT&&(f=k[l].targetBlock())&&(k[l]===h?e=f:g=g.concat(b(f)))}while(e);return g},c=[];a=a.getTopBlocks(!0);for(var d=0;d<a.length;d++)c=c.concat(b(a[d]));return c};
Blockly.StaticTyping.getBlockVars=function(a){var b=[],c=a.getVars?a.getVars():[].concat.apply([],a.inputList.map(function(i){return i.fieldRow})).filter(function(x){return x.referencesVariables()}).map(function(x){return x.getValue()});if(c){for(var d=0;d<c.length;d++){var e=c[d],f=a.getVarType;f&&(f=f.call(a,e),b.push([e,f]))}}return b};
Blockly.StaticTyping.prototype.assignTypeToVars=function(a,b,c){switch(this.varTypeDict[b]){case void 0:case Blockly.Types.UNDEF:this.varTypeDict[b]=c;if(c!=Blockly.Types.UNDEF&&void 0!==this.pendingVarTypeDict[b])for(var d=0;d<this.pendingVarTypeDict[b].length;d++)this.assignTypeToVars(a,this.pendingVarTypeDict[b][d],c);break;default:this.setBlockTypeWarning(a,c,b,this.varTypeDict[b])}};
Blockly.StaticTyping.prototype.setBlockTypeWarning=function(a,b,c){var d=a.workspace.getVariableMap().getVariableById(c);if(d)var e=d.name;b==Blockly.Types.CHILD_BLOCK_MISSING||this.varTypeDict[c]==Blockly.Types.CHILD_BLOCK_MISSING?a.setWarningText(null,"varType"):b!==Blockly.Types.UNDEF&&"variables_get"!=a.type?this.varTypeDict[c]!==b&&(d=Blockly.Msg.VARIABLES_SET_WARNING,c=this.varTypeDict[c],c==Blockly.Types.NUMBER&&b==Blockly.Types.DECIMAL&&(d+="\n"+Blockly.Msg.VARIABLES_SET_WARNING_NUMBERS),Blockly.Arduino.getArduinoType_?
(c=Blockly.Arduino.getArduinoType_(c),b=Blockly.Arduino.getArduinoType_(b)):(c=c.typeName,b=b.typeName),d=d.replace("%1",e),d=d.replace("%2",c),d=d.replace("%3",b),a.setWarningText(d,"varType")):a.setWarningText(null,"varType")};
Blockly.StaticTyping.prototype.setProcedureArgs=function(a){a=a.getTopBlocks();for(var b=0,c=a.length;b<c;b++){var d=a[b].setArgsType;d&&d.call(a[b],this.varTypeDict)}};

// --- Controls of the workspace (trash, backpack, zoom): a control that does not fit in the column of the corner goes
// in the next column, instead of being bumped out of the workspace (short workspace) or over another control ---
/**
 * @param {!Blockly.WorkspaceSvg} workspace
 * @param {!Blockly.MetricsManager.UiMetrics} metrics
 * @param {!Array<!Blockly.utils.Rect>} savedPositions rectangles of the controls already placed
 * @param {!Blockly.utils.Rect} start position in the corner
 * @param {!Blockly.uiPosition.bumpDirection} direction
 * @returns {!Blockly.utils.Rect} the first position fully in the workspace, or the most visible one
 */
Blockly.vittaPlaceControl = function (workspace, metrics, savedPositions, start, direction) {
  var ui = Blockly.uiPosition;
  var top = metrics.absoluteMetrics.top, bottom = top + metrics.viewMetrics.height;
  var isLeft = ui.getCornerOppositeToolbox(workspace, metrics).horizontal === ui.horizontalPosition.LEFT;
  var step = (start.right - start.left + 20) * (isLeft ? 1 : -1);
  var best = null, bestVisible = -Infinity;
  for (var column = 0; column < 4; column++) {
    var rect = new Blockly.utils.Rect(start.top, start.bottom, start.left + column * step, start.right + column * step);
    rect = ui.bumpPositionRect(rect, 20, direction, savedPositions);
    var visible = Math.min(bottom, rect.bottom) - Math.max(top, rect.top);
    if (visible >= rect.bottom - rect.top) return rect;
    if (visible > bestVisible) {
      best = rect;
      bestVisible = visible;
    }
  }
  return best;
};

// --- Zoom controls: screenshot button (enabled by the zoom "screenshot" option) ---
// Internals of the zoom controls: "workspace", "svgGroup"..., and since Blockly 13 each button
// is a control object ("zoomOutControl"...) whose SVG group is getGroup().
Blockly.ZoomControls.prototype.vittaGet_ = function (name) {
  if (this[name] !== undefined) {
    return this[name];
  }
  var control = this[name.replace(/Group$/, "Control")];
  return control ? control.getGroup() : null;
};
Blockly.ZoomControls.prototype.SCREENSHOT_WIDTH_ = 38;
Blockly.ZoomControls.prototype.SCREENSHOT_HEIGHT_ = 32;
(function () {
  var proto = Blockly.ZoomControls.prototype;
  var createDom = proto.createDom;
  proto.createDom = function () {
    var svgGroup = createDom.call(this);
    if (this.vittaGet_("workspace").options.zoomOptions.screenshot) {
      this.createScreenshotSvg_(String(Math.random()).substring(2));
    }
    return svgGroup;
  };
  var position = proto.position;
  proto.position = function (metrics, savedPositions) {
    position.call(this, metrics, savedPositions);
    if (!this.screenshotGroup_ || !this.vittaGet_("zoomOutGroup")) {
      return;
    }
    // When the controls are at the bottom, the core moves the zoom-out button down.
    var outTransform = this.vittaGet_("zoomOutGroup").getAttribute("transform");
    var atBottom = !!outTransform && !/^translate\(0,\s*0\)$/.test(outTransform);
    var y;
    if (atBottom) {
      y = -this.vittaGet_("LARGE_SPACING") - this.SCREENSHOT_HEIGHT_;
      this.screenshotGroup_.setAttribute("transform", "translate(-2, " + y + ")");
    } else {
      y = this.vittaGet_("SMALL_SPACING") + this.vittaGet_("HEIGHT") + (this.vittaGet_("zoomResetGroup") ? this.vittaGet_("LARGE_SPACING") + this.vittaGet_("HEIGHT") : 0) + this.vittaGet_("LARGE_SPACING") + this.SCREENSHOT_HEIGHT_;
      this.screenshotGroup_.setAttribute("transform", "translate(0, " + y + ")");
    }
    // placed with the screenshot button (above the zoom buttons at the bottom, under them at the top)
    var ui = Blockly.uiPosition;
    var workspace = this.vittaGet_("workspace");
    var corner = ui.getCornerOppositeToolbox(workspace, metrics);
    var rect = this.getBoundingRectangle();
    var start = ui.getStartPositionRect(corner, new Blockly.utils.Size(rect.right - rect.left, rect.bottom - rect.top),
      this.vittaGet_("MARGIN_HORIZONTAL"), this.vittaGet_("MARGIN_VERTICAL"), metrics, workspace);
    var isBottom = corner.vertical === ui.verticalPosition.BOTTOM;
    rect = Blockly.vittaPlaceControl(workspace, metrics, savedPositions, start, isBottom ? ui.bumpDirection.UP : ui.bumpDirection.DOWN);
    if (rect.left !== start.left) {
      // Not in the corner: the zoom goes there, the controls it would cover (trash, backpack) beside it, workspace side
      rect = start;
      var isLeft = corner.horizontal === ui.horizontalPosition.LEFT;
      var controls = workspace.getComponentManager().getComponents(Blockly.ComponentManager.Capability.POSITIONABLE, true);
      savedPositions.length = 0;
      for (var i = 0; controls[i] !== this; i++) {
        var other = controls[i].getBoundingRectangle();
        if (other && other.intersects(rect)) {
          var dx = isLeft ? rect.right + 20 - other.left : rect.left - 20 - other.right;
          var field = "left_" in controls[i] ? "_" : "";
          controls[i]["left" + field] += dx;
          var group = controls[i]["svgGroup" + field];
          if (group) group.setAttribute("transform", "translate(" + controls[i]["left" + field] + "," + controls[i]["top" + field] + ")");
          other = controls[i].getBoundingRectangle();
        }
        if (other) savedPositions.push(other);
      }
    }
    this.top = rect.top + (isBottom ? this.vittaScreenshotSpace_() : 0);
    this.left = rect.left;
    this.vittaGet_("svgGroup").setAttribute("transform", "translate(" + this.left + "," + this.top + ")");
  };
  // Room of the screenshot button, out of the rectangle of the zoom buttons
  proto.vittaScreenshotSpace_ = function () {
    return this.screenshotGroup_ ? this.vittaGet_("LARGE_SPACING") + this.SCREENSHOT_HEIGHT_ : 0;
  };
  var getBoundingRectangle = proto.getBoundingRectangle;
  proto.getBoundingRectangle = function () {
    var rect = getBoundingRectangle.call(this);
    var workspace = this.vittaGet_("workspace");
    var isBottom = Blockly.uiPosition.getCornerOppositeToolbox(workspace, workspace.getMetricsManager().getUiMetrics()).vertical
      === Blockly.uiPosition.verticalPosition.BOTTOM;
    var space = this.vittaScreenshotSpace_();
    return isBottom ? new Blockly.utils.Rect(rect.top - space, rect.bottom, rect.left, rect.right)
      : new Blockly.utils.Rect(rect.top, rect.bottom + space, rect.left, rect.right);
  };
  var dispose = proto.dispose;
  proto.dispose = function () {
    if (this.onScreenshotWrapper_) {
      Blockly.browserEvents.unbind(this.onScreenshotWrapper_);
      Blockly.browserEvents.unbind(this.onScreenshotDownWrapper_);
      this.onScreenshotWrapper_ = null;
    }
    dispose.call(this);
  };
})();

Blockly.ZoomControls.prototype.createScreenshotSvg_ = function (rnd) {
  this.screenshotGroup_ = Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.G, { "class": "blocklyZoom" }, this.vittaGet_("svgGroup"));
  var clip = Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.CLIPPATH, { id: "blocklyScreenshotClipPath" + rnd }, this.screenshotGroup_);
  Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.RECT, { width: this.SCREENSHOT_WIDTH_, height: this.SCREENSHOT_HEIGHT_ }, clip);
  // own picture, in the grey of Blockly's sprites.svg (the zoom and trash icons): same CSS filters (main.css)
  Blockly.utils.dom.createSvgElement(Blockly.utils.Svg.IMAGE, {
    width: this.SCREENSHOT_WIDTH_,
    height: this.SCREENSHOT_HEIGHT_,
    href: this.vittaGet_("workspace").options.pathToMedia + "screenshot.svg",
    "clip-path": "url(#blocklyScreenshotClipPath" + rnd + ")"
  }, this.screenshotGroup_);
  // Touch screens: no "mousedown" (the workspace cancels the pointerdown) and the "click" following a tap would land on
  // the modal opened on "pointerdown". So "pointerdown" only keeps the workspace from starting a gesture, the modal opens on "click".
  this.onScreenshotDownWrapper_ = Blockly.browserEvents.bind(this.screenshotGroup_, "pointerdown", null, function (e) {
    e.stopPropagation();
  });
  this.onScreenshotWrapper_ = Blockly.browserEvents.bind(this.screenshotGroup_, "click", null, this.screenshot_.bind(this));
};

// Screenshot of the blocks: the modal "modal-blocks-screenshot" (generalModals.js) chooses the quality (scale of the
// image) and the format, else a PNG at the scale 2
Blockly.VittaScreenshot = {
  controls: null,
  EXTENSIONS: { png: "png", jpeg: "jpg", webp: "webp" },
  open: function (controls) {
    this.controls = controls;
    if (typeof pseudoModal === "undefined" || !document.getElementById("modal-blocks-screenshot")) {
      return this.save(2, "png");
    }
    this.update();
    pseudoModal.openModal("modal-blocks-screenshot");
  },
  options: function () {
    return {
      scale: Number(document.getElementById("blocks-screenshot-quality").value),
      format: document.getElementById("blocks-screenshot-format").value
    };
  },
  // size of the image at the chosen quality (limited by the browser canvas)
  update: function () {
    var box = this.controls.vittaGet_("workspace").getBlocksBoundingBox();
    var width = box.right - box.left, height = box.bottom - box.top;
    var scale = Blockly.ZoomControls.canvasScale_(this.options().scale, width, height);
    var size = document.getElementById("blocks-screenshot-size");
    size.textContent = width > 0 ? i18next.t("modals.standard.blocksScreenshot.size", { width: Math.floor(scale * width), height: Math.floor(scale * height) }) : "";
  },
  download: function () {
    var options = this.options();
    this.save(options.scale, options.format);
    pseudoModal.closeModal("modal-blocks-screenshot");
  },
  save: function (scale, format) {
    var extension = this.EXTENSIONS[format];
    this.controls.workspaceToSvg_(function (dataUri) {
      if (!dataUri) return;
      var link = document.createElement("a");
      var now = new Date();
      var name = "blocks_screenshot_" + ["_", now.getFullYear(), now.getMonth(), now.getDate(), "_", now.getHours(), now.getMinutes(), now.getSeconds()].join("");
      link.download = name + "." + extension;
      link.target = "_self";
      link.href = dataUri;
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    }, "", { scale: scale, format: format });
  }
};

Blockly.ZoomControls.prototype.screenshot_ = function (e) {
  this.vittaGet_("workspace").markFocused();
  Blockly.VittaScreenshot.open(this);
  var fireZoomEvent = this.fireZoomEvent_ || this.fireZoomEvent;
  if (fireZoomEvent) {
    fireZoomEvent.call(this);
  } else {
    // Blockly 13 moved fireZoomEvent to the zoom buttons: same click event.
    Blockly.Events.fire(new (Blockly.Events.get(Blockly.Events.CLICK))(null, this.vittaGet_("workspace").id, "zoom_controls"));
  }
  Blockly.Touch.clearTouchIdentifier();
  e.stopPropagation();
  e.preventDefault();
};

// Standalone SVG (string) of the blocks of a workspace: the .blockly* CSS and the images (base64) are embedded.
// Used by the screenshot (workspaceToSvg_) and by the CI (.github/scripts/render-blocks.mjs).
Blockly.VittaScreenshot.workspaceSvg = async function (workspace, t) {
  async function fetchImageAsBase64Url(imageUrl) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', imageUrl, true);
      xhr.responseType = 'arraybuffer';
      xhr.onload = function () {
        const bytes = new Uint8Array(xhr.response);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        resolve('data:image/png;base64,' + btoa(binary));
      };
      xhr.onerror = function (e) {
        reject(e);
      };
      xhr.send();
    });
  }

  const textareas = document.getElementsByTagName('textarea');
  for (let i = 0; i < textareas.length; i++) {
    textareas[i].textContent = textareas[i].value;
  }

  const boundingBox = workspace.getBlocksBoundingBox();
  const x = boundingBox.x || boundingBox.left;
  const y = boundingBox.y || boundingBox.top;
  const width = boundingBox.width || boundingBox.right - x;
  const height = boundingBox.height || boundingBox.bottom - y;

  const canvas = workspace.getCanvas().cloneNode(true);
  canvas.removeAttribute('transform');

  const images = canvas.getElementsByTagName('image');
  for (let i = 0; i < images.length; i++) {
    const imageUrl = images[i].getAttribute('xlink:href');
    if (imageUrl && !imageUrl.startsWith('data:image')) {
      console.log(`href ${imageUrl}`);
      let base64Url = '';
      try {
        base64Url = await fetchImageAsBase64Url(imageUrl);
        console.log(base64Url);
      } catch (error) {
        console.error(error);
      }
      canvas.getElementsByTagName('image')[i].setAttribute('xlink:href', base64Url);
    }
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  svg.appendChild(canvas);
  svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
  svg.setAttribute(
    'class',
    `blocklySvg ${workspace.options.renderer || 'geras'}-renderer ${
      workspace.getTheme ? workspace.getTheme().name + '-theme' : ''
    }`
  );
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.setAttribute('style', 'background-color: transparent');

  const css = [].slice
    .call(document.head.querySelectorAll('style'))
    .filter(function (style) {
      // Since Blockly 13 the renderer styles are injected without an id.
      return /\.blockly[A-Z]/.test(style.textContent) || style.id.startsWith('blockly-');
    })
    .map(function (style) {
      return style.innerText;
    })
    .join('\n');

  const style = document.createElement('style');
  style.innerHTML = css + '\n' + t;
  svg.insertBefore(style, svg.firstChild);

  // replace all xlinks:href by simple hrefs
  svg.querySelectorAll('*').forEach((element) => {
    // Check if the element has an xlink:href attribute
    if (element.hasAttribute('xlink:href')) {
      // Get the value of the xlink:href attribute
      const xlinkHref = element.getAttribute('xlink:href');
  
      // Set the href attribute to the value of the xlink:href attribute
      element.setAttribute('href', xlinkHref);
  
      // Remove the xlink:href attribute
      element.removeAttribute('xlink:href');
    }
  });

  // import both components and high-contrast and add its raw contents to the SVG as a <style> element
  // check if #hc-css-stylesheet is enabled before applying this, or if it doesn't exist check the localStorage contrast value for "high"
  if ((document.getElementById('hc-css-stylesheet') && !document.getElementById('hc-css-stylesheet').disabled) || localStorage.getItem('contrast') === 'high') {

    const cssFiles = [
      `${CDN_PATH}/public/css/components.css`,
      `${CDN_PATH}/public/css/high-contrast.css`
    ];
    let cssText = "";

    for (let i = 0; i < cssFiles.length; i++) {
      // fetch contents of css file and add it to cssText
      const response = await fetch(cssFiles[i]);

      if (response.ok) {
        const css = await response.text();
        cssText += css;
      }

    };

    const fetchedStyle = document.createElement('style');
    fetchedStyle.innerHTML = cssText;
    canvas.appendChild(fetchedStyle);

    // check the current theme- and contrast classes on the html and add them to the svg
    const htmlClasses = document.documentElement.classList;
    let classesToAdd = '';
      
    // Check for classes starting with 'theme-' and add them to the string
    for (const className of htmlClasses) {
      if (className.startsWith('theme-')) {
        classesToAdd += ` ${className}`;
      }
    }

    // trim the classes
    classesToAdd = classesToAdd.trim();

    // add the accumulated classes to the classlist of the svg
    svg.classList.add(classesToAdd);
  }

  const svgString = new XMLSerializer().serializeToString(svg);
  return svgString.replace(/&nbsp/g, '&#160');
};

Blockly.ZoomControls.prototype.workspaceToSvg_ = async function (e, t, imageOptions) {
  const boundingBox = this.vittaGet_("workspace").getBlocksBoundingBox();
  const x = boundingBox.x || boundingBox.left;
  const y = boundingBox.y || boundingBox.top;
  const width = boundingBox.width || boundingBox.right - x;
  const height = boundingBox.height || boundingBox.bottom - y;
  const svgString = await Blockly.VittaScreenshot.workspaceSvg(this.vittaGet_("workspace"), t);
  const svgDataUri = 'data:image/svg+xml,' + encodeURIComponent(svgString);
  this.svgToPng_(svgDataUri, width, height, e, imageOptions);
};

// Scale of the image, within the limits of the browser canvas (16384 px a side, 268 M pixels): else an empty image
Blockly.ZoomControls.canvasScale_ = function (scale, width, height) {
  return Math.min(scale, 16384 / width, 16384 / height, Math.sqrt(268000000 / (width * height)));
};

// imageOptions: scale (2 by default) and format (png, jpeg or webp)
Blockly.ZoomControls.prototype.svgToPng_ = function (data, width, height, callback, imageOptions) {
  imageOptions = imageOptions || {};
  var format = imageOptions.format || "png";
  var canvas = document.createElement("canvas");
  var context = canvas.getContext("2d");
  var img = new Image();
  var scale = Blockly.ZoomControls.canvasScale_(imageOptions.scale || 2, width, height);
  canvas.width = Math.floor(scale * width);
  canvas.height = Math.floor(scale * height);
  img.onload = function () {
    // no transparency in JPG: white background instead of black
    if (format === "jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(img, 0, 0, width, height, 0, 0, canvas.width, canvas.height);
    try {
      callback(canvas.toDataURL("image/" + format, 0.92));
    } catch (err) {
      console.warn("Error converting the workspace svg to a png");
      callback("");
    }
  };
  img.src = data;
};

// --- FieldCheckboxColor: checkbox drawn as a coloured square ---
// options: {color, height, width, reverseColors, margin}
Blockly.FieldCheckboxColor = class extends Blockly.Field {
  constructor(value, options, validator, config) {
    super(value, validator, config);
    options = options || {};
    this.color_ = options.color !== undefined ? options.color : null;
    this.height_ = options.height !== undefined ? options.height : null;
    this.width_ = options.width !== undefined ? options.width : null;
    this.reverseColors_ = options.reverseColors !== undefined ? options.reverseColors : false;
    this.margin_ = options.margin !== undefined ? options.margin : 0;
    // set on the instance by the Field constructor: overridden here
    this.SERIALIZABLE = true;
    this.CURSOR = "default";
  }

  static fromJson(options) {
    return new this(options.checked, undefined, options);
  }

  fill_() {
    if (this.reverseColors_) {
      return this.value_ ? this.color_ : "black";
    }
    return this.value_ ? (this.color_ || this.DEFAULT_COLOR) : "white";
  }

  initView() {
    super.initView();
    this.borderRect_.style.fill = this.fill_();
    // Click toggles the LED; holding the left button down paints the hovered LEDs of the same block with the
    // value of the first one (drawing or erasing), in a single undo step
    this.fieldGroup_.addEventListener("pointerdown", (e) => {
      const block = this.getSourceBlock();
      if (e.button !== 0 || !block || block.isInFlyout || !block.isEditable()) return;
      // No Blockly gesture (block drag, field click toggle): this listener is added before Field.bindEvents_
      // on the same element (the field click target), so it runs first and can stop Blockly's one
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) {
        e.target.releasePointerCapture(e.pointerId); // touch: let pointerenter reach the other LEDs
      }
      Blockly.Events.setGroup(true);
      Blockly.FieldCheckboxColor.painting_ = { block: block, value: !this.value_ };
      this.setValue(!this.value_);
    });
    this.fieldGroup_.addEventListener("pointerenter", () => {
      const painting = Blockly.FieldCheckboxColor.painting_;
      if (painting && painting.block === this.getSourceBlock()) {
        this.setValue(painting.value);
      }
    });
  }

  render_() {
    this.size_.height = this.height_ || this.DEFAULT_SIZE;
    this.size_.width = this.width_ || this.DEFAULT_SIZE;
    this.borderRect_.setAttribute("width", this.size_.width);
    this.borderRect_.setAttribute("height", this.size_.height);
    this.borderRect_.setAttribute("rx", 8);
    this.borderRect_.setAttribute("ry", 4);
    this.size_.width -= this.margin_;
    if (this.fieldGroup_) {
      this.fieldGroup_.setAttribute("transform", "translate(0, -" + this.margin_ + ")");
    }
    // Réduire la hauteur déclarée pour que Blockly resserre les lignes
    this.size_.height -= this.margin_ * 2;
  }

  showEditor_() {
    this.setValue(!this.value_);
  }

  doClassValidation_(value) {
    if (value === true || value === "TRUE") {
      return "TRUE";
    }
    if (value === false || value === "FALSE") {
      return "FALSE";
    }
    return null;
  }

  doValueUpdate_(value) {
    this.value_ = this.convertValueToBool_(value);
    if (this.textElement_) {
      this.textElement_.style.display = this.value_ ? "block" : "none";
    }
    if (this.borderRect_) {
      this.borderRect_.style.fill = this.fill_();
    }
  }

  getValue() {
    return this.value_ ? "TRUE" : "FALSE";
  }

  convertValueToBool_(value) {
    return typeof value === "string" ? value === "TRUE" : !!value;
  }
};
Blockly.FieldCheckboxColor.prototype.DEFAULT_VALUE = false;
Blockly.FieldCheckboxColor.prototype.DEFAULT_COLOR = "rgb(250,15,15)";
// End of a LED painting stroke (see FieldCheckboxColor.initView)
Blockly.FieldCheckboxColor.painting_ = null;
document.addEventListener("pointerup", () => {
  if (Blockly.FieldCheckboxColor.painting_) {
    Blockly.FieldCheckboxColor.painting_ = null;
    Blockly.Events.setGroup(false);
  }
});
Blockly.FieldCheckboxColor.prototype.DEFAULT_SIZE = 30;
Blockly.fieldRegistry.register("field_checkbox_color", Blockly.FieldCheckboxColor);

// --- FieldColourCustom: colour field drawn as a square of the chosen size ---
// options: {height, width, stopPropagation}
Blockly.FieldColourCustom = class extends Blockly.FieldColour {
  constructor(value, options, validator) {
    super(value, validator);
    options = options || {};
    this.height_ = options.height;
    this.width_ = options.width;
    this.stopPropagation_ = options.stopPropagation || false;
    this.SERIALIZABLE = true;
    this.CURSOR = "default";
  }

  static fromJson(options) {
    return new this(options.colour, undefined, options);
  }

  initView() {
    this.size_ = new Blockly.utils.Size(this.width_ || this.DEFAULT_SIZE, this.height_ || this.DEFAULT_SIZE);
    this.createBorderRect_();
    this.borderRect_.style.fillOpacity = "1";
  }

  render_() {
    this.size_.height = this.height_ || this.DEFAULT_SIZE;
    this.size_.width = this.width_ || this.DEFAULT_SIZE;
    this.borderRect_.setAttribute("width", this.size_.width);
    this.borderRect_.setAttribute("height", this.size_.height);
    this.borderRect_.setAttribute("rx", 4);
    this.borderRect_.setAttribute("ry", 4);
  }

  applyColour() {
    if (this.borderRect_) {
      this.borderRect_.style.fill = this.getValue();
    }
  }

  doValueUpdate_(value) {
    this.value_ = value;
    if (this.borderRect_) {
      this.borderRect_.style.fill = value;
    }
  }

  showEditor_() {
    if (this.stopPropagation_) {
      return;
    }
    super.showEditor_();
  }
};
Blockly.FieldColourCustom.prototype.DEFAULT_SIZE = 24;
Blockly.fieldRegistry.register("field_colour_custom", Blockly.FieldColourCustom);

// --- FieldDate: ISO date (YYYY-MM-DD) edited with the browser date picker ---
// Replaces the @blockly/field-date plugin, whose Blockly 7 build cannot extend Blockly 8 classes.
Blockly.FieldDate = class extends Blockly.FieldTextInput {
  constructor(value, validator, config) {
    super(value, validator, config);
    this.SERIALIZABLE = true;
  }

  static fromJson(options) {
    return new this(options.date, undefined, options);
  }

  doClassValidation_(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || "");
    if (!match) {
      return null;
    }
    var date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3]));
    return date.getUTCMonth() === +match[2] - 1 && date.getUTCDate() === +match[3] ? value : null;
  }

  widgetCreate_() {
    var input = super.widgetCreate_();
    input.type = "date";
    return input;
  }
};
Blockly.FieldDate.prototype.DEFAULT_VALUE = new Date().toISOString().slice(0, 10);
Blockly.fieldRegistry.register("field_date", Blockly.FieldDate);

// --- Dropdowns usable in the toolbox ---
// By default, fields of the blocks shown in an auto-closing flyout (category toolbox)
// are not clickable. Dropdowns can be opened directly in the toolbox, the chosen option
// is kept when the block is dragged to the workspace.
Blockly.FieldDropdown.prototype.isClickableInFlyout = function () {
  return true;
};

// --- Disabled blocks keep the colour of their category ---
// Blockly fills disabled blocks with a grey hatched pattern (blocklyDisabledPattern), so the category of the
// block can't be recognised anymore: only the blocklyDisabled class is kept, styled in main.css.
Blockly.blockRendering.PathObject.prototype.updateDisabled_ = function (disabled) {
  this.setClass_('blocklyDisabled', disabled);
};

// --- Blockly dialogs (prompt, confirm, alert) displayed as Vittascience modals ---
// Used for example to create or rename a variable, or to confirm the deletion of blocks.
(function () {
  const translate = (key, fallback) => {
    if (typeof i18next !== 'undefined' && i18next.exists && i18next.exists(key)) return i18next.t(key);
    return fallback;
  };
  let closeOpenedDialog = null;

  /**
   * Open a modal and give the result to done: the input value (or true) if confirmed, null if cancelled.
   */
  const openDialog = function (options, done) {
    if (closeOpenedDialog) closeOpenedDialog(null);

    const modal = document.createElement('div');
    modal.className = 'vitta-modal vitta-modal-warning blockly-vitta-dialog';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const header = document.createElement('div');
    header.className = 'vitta-modal-header';
    const title = document.createElement('span');
    title.className = 'vitta-modal-title';
    const icon = document.createElement('i');
    icon.className = options.icon;
    const titleText = document.createElement('span');
    titleText.textContent = options.title;
    title.append(icon, titleText);
    const exitButton = document.createElement('button');
    exitButton.type = 'button';
    exitButton.className = 'vitta-modal-exit-btn vitta-button btn';
    exitButton.innerHTML = '<i class="fa fa-times"></i>';
    header.append(title, exitButton);

    const content = document.createElement('div');
    content.className = 'vitta-modal-content';
    if (options.message) {
      const message = document.createElement('p');
      message.className = 'blockly-vitta-dialog-message';
      message.textContent = options.message;
      content.appendChild(message);
    }
    let input = null;
    if (options.input) {
      input = document.createElement('input');
      input.type = 'text';
      input.className = 'form-control';
      input.value = options.defaultValue || '';
      input.setAttribute('aria-label', options.title);
      content.appendChild(input);
    }

    const footer = document.createElement('div');
    footer.className = 'vitta-modal-footer';
    const buttons = document.createElement('div');
    buttons.className = 'modal-footer-div';
    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.className = 'btn v-btn';
    confirmButton.style.flex = '1';
    confirmButton.textContent = translate('modals.standard.codeOnly.confirm', 'OK');
    buttons.appendChild(confirmButton);
    if (options.cancel) {
      const cancelButton = document.createElement('button');
      cancelButton.type = 'button';
      cancelButton.className = 'btn v-btn-basic ms-1';
      cancelButton.style.flex = '1';
      cancelButton.textContent = translate('modals.standard.codeOnly.cancel', 'Cancel');
      cancelButton.addEventListener('click', () => close(null));
      buttons.appendChild(cancelButton);
    }
    footer.appendChild(buttons);
    modal.append(header, content, footer);

    const close = function (result) {
      modal.remove();
      document.removeEventListener('keydown', onKeyDown, true);
      closeOpenedDialog = null;
      done(result);
    };
    const confirm = () => close(input ? input.value : true);
    const onKeyDown = function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        confirm();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close(null);
      }
    };
    confirmButton.addEventListener('click', confirm);
    exitButton.addEventListener('click', () => close(options.cancel ? null : true));
    document.addEventListener('keydown', onKeyDown, true);
    closeOpenedDialog = close;

    document.body.appendChild(modal);
    modal.style.display = 'block';
    modal.style.zIndex = 3000;
    (input || confirmButton).focus();
    if (input) input.select();
  };

  Blockly.dialog.setPrompt(function (message, defaultValue, callback) {
    openDialog({ title: message, icon: 'fas fa-pen', input: true, defaultValue, cancel: true }, (result) => callback(result));
  });

  Blockly.dialog.setConfirm(function (message, callback) {
    openDialog({ title: translate('modals.warning.default.title', 'Warning!'), icon: 'fa fa-exclamation-circle', message, cancel: true }, (result) => callback(result !== null));
  });

  Blockly.dialog.setAlert(function (message, callback) {
    openDialog({ title: translate('modals.warning.default.title', 'Warning!'), icon: 'fa fa-exclamation-circle', message, cancel: false }, () => callback && callback());
  });
})();
