<script lang="ts">
    import {duration, decelerate} from "./material-motion";
    import {onMount} from "svelte";
    import type {Module as TModule} from "../../integration/types";
    import {listen} from "../../integration/ws";
    import Module from "./Module.svelte";
    import type {KeyboardKeyEvent, ModuleToggleEvent} from "../../integration/events";
    import {fade} from "svelte/transition";
    import {
        gridSize,
        highlightModuleName,
        maxPanelZIndex,
        scaleFactor,
        showGrid,
        snappingEnabled
    } from "./clickgui_store";
    import {setItem} from "../../integration/persistent_storage";

    export let category: string;
    export let modules: TModule[] = [];
    export let panelIndex: number;
    export let icon: string | undefined = undefined;

    let panelElement: HTMLElement;
    let modulesElement: HTMLElement;
    let contentElement: HTMLElement;
    let expandButtonElement: HTMLElement;

    let moving = false;
    let originX = 0;
    let originY = 0;
    let initialWidth = 0;
    let renderedHeight = 48;
    let offsetX = 0;
    let offsetY = 0;
    let isClosing = false;

    let scrollPositionSaveTimeout: number | undefined;

    const panelConfig = loadPanelConfig();

    const savedScrollTop = panelConfig.scrollTop;
    const scrollRestorer = new ResizeObserver(() => {
        modulesElement.scrollTo({top: savedScrollTop, behavior: "instant"});
    });

    let ignoreGrid = false;

    interface PanelConfig {
        top: number;
        left: number;
        expanded: boolean;
        scrollTop: number;
        zIndex: number;
        docked?: boolean;
    }

    function showFallbackIcon(event: Event) {
        (event.currentTarget as HTMLImageElement).src = "img/clickgui/icon-client.svg";
    }

    function clamp(number: number, min: number, max: number) {
        return Math.max(min, Math.min(number, max));
    }

    function loadPanelConfig(): PanelConfig {
        const localStorageItem = localStorage.getItem(
            `clickgui.panel.${category}`,
        );

        if (!localStorageItem) {
            return {
                docked: true,
                top: panelIndex * 50 + 20,
                left: 20,
                expanded: panelIndex < (document.documentElement.clientWidth * 2 / $scaleFactor >= 840 ? 3 : 1),
                scrollTop: 0,
                zIndex: 0
            };
        } else {
            const config: PanelConfig = JSON.parse(localStorageItem);

            // Migration
            if (!config.zIndex) {
                config.zIndex = 0;
            }

            if (config.zIndex > $maxPanelZIndex) {
                $maxPanelZIndex = config.zIndex;
            }

            return config;
        }
    }

    async function savePanelConfig() {
        await setItem(
            `clickgui.panel.${category}`,
            JSON.stringify(panelConfig),
        );
    }

    function fixPosition() {
        panelConfig.left = clamp(panelConfig.left, 0, document.documentElement.clientWidth * (2 / $scaleFactor) - panelElement.offsetWidth);
        panelConfig.top = clamp(panelConfig.top, 0, document.documentElement.clientHeight * (2 / $scaleFactor) - panelElement.offsetHeight);
    }

    function onMouseDown(e: MouseEvent) {
        if (e.button !== 0 && e.button !== 1) return;

        if (expandButtonElement.contains(e.target as Node)) return;
        // An image drag would take the native mouseup away from the panel.
        e.preventDefault();
        moving = true;
        const b = panelElement.getBoundingClientRect();
        originX = e.clientX;
        originY = e.clientY;
        initialWidth = panelElement.offsetWidth;
        offsetX = (e.clientX - b.left) * (2 / $scaleFactor);
        offsetY = (e.clientY - b.top) * (2 / $scaleFactor);
        panelConfig.zIndex = ++$maxPanelZIndex;

        $showGrid = $snappingEnabled && !expandButtonElement.contains(e.target as HTMLElement);
    }

    function onMouseMove(e: MouseEvent) {
        if (moving) {
            if (panelConfig.docked) {
                if (Math.hypot(e.clientX-originX,e.clientY-originY) < 4) return;
                panelConfig.docked = false;
            }
            const newLeft = (e.clientX * (2 / $scaleFactor) - offsetX);
            const newTop = (e.clientY * (2 / $scaleFactor) - offsetY);

            panelConfig.left = snapToGrid(newLeft);
            panelConfig.top = snapToGrid(newTop);

            fixPosition();
        }
    }

    function onMouseUp() {
        if (moving && !panelConfig.docked) {
            savePanelConfig();
        }
        moving = false;
        $showGrid = false;
    }

    function toggleExpanded() {
        panelConfig.expanded = !panelConfig.expanded;

        savePanelConfig();
    }

    /**
     * The panel only reaches its new height once the `max-height` transition of the module
     * list has finished, so the position can only be clamped here. Doing it right after the
     * toggle would measure the height the panel had *before* it was expanded or collapsed.
     */
    function handleModulesTransitionEnd(e: TransitionEvent) {
        if (e.target !== modulesElement || e.propertyName !== "max-height") {
            return;
        }

        if (panelConfig.docked) return;
        const {left, top} = panelConfig;

        fixPosition();

        if (panelConfig.left !== left || panelConfig.top !== top) {
            savePanelConfig();
        }
    }

    function handleModulesScroll() {
        if (isClosing) {
            return;
        }

        panelConfig.scrollTop = modulesElement.scrollTop;

        if (scrollPositionSaveTimeout !== undefined) {
            clearTimeout(scrollPositionSaveTimeout);
        }
        scrollPositionSaveTimeout = setTimeout(() => {
            savePanelConfig();
        }, 500)
    }

    function stopRestoringScroll() {
        scrollRestorer.disconnect();
    }

    highlightModuleName.subscribe((name) => {
        const highlightModule = modules.find(
            (m) => m.name === name,
        );
        if (highlightModule) {
            panelConfig.zIndex = ++$maxPanelZIndex;
            panelConfig.expanded = true;
            savePanelConfig();
        }
    });

    listen("moduleToggle", (e: ModuleToggleEvent) => {
        const moduleName = e.moduleName;
        const moduleEnabled = e.enabled;

        const mod = modules.find((m) => m.name === moduleName);
        if (!mod) return;

        mod.enabled = moduleEnabled;
        modules = modules;
    });

    onMount(() => {
        scrollRestorer.observe(contentElement);
        const size = new ResizeObserver(() => renderedHeight = panelElement.offsetHeight);
        size.observe(panelElement);
        return () => { stopRestoringScroll(); size.disconnect(); };
    });

    listen("keyboardKey", (e: KeyboardKeyEvent) => {
        if (e.key === "key.keyboard.left.shift") {
            ignoreGrid = e.action === 1;
        }
    });

    function snapToGrid(value: number): number {
        if (ignoreGrid || !$snappingEnabled) return value;

        return Math.round(value / $gridSize) * $gridSize;
    }
</script>

<svelte:window on:blur={onMouseUp} on:mouseup={onMouseUp} on:mousemove={onMouseMove}/>

<div
        class="panel"
        class:docked={panelConfig.docked}
        style="--panel-height: {renderedHeight}px; --panel-x: {panelConfig.left}px; --panel-y: {panelConfig.top}px; --drag-width: {initialWidth || 250}px; z-index: {panelConfig.zIndex};"
        bind:this={panelElement}
        transition:fade|global={{easing: decelerate, duration: duration(150)}}
        on:outrostart={() => isClosing = true}
>
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div
            class="title"
            on:mousedown={onMouseDown}
            on:contextmenu|preventDefault={toggleExpanded}
    >
        <img
                class="icon"
                src={icon ?? `img/clickgui/icon-${category.toLowerCase()}.svg`}
                alt="" draggable="false"
                on:error={showFallbackIcon}
        />
        <span class="category">{category}</span>

        <!-- svelte-ignore a11y_consider_explicit_label -->
        <button class="expand-toggle" aria-label={category} aria-expanded={panelConfig.expanded} on:click={toggleExpanded} bind:this={expandButtonElement}>
            <div class="icon" class:expanded={panelConfig.expanded}></div>
        </button>
    </div>

    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div
            class="modules"
            class:expanded={panelConfig.expanded}
            on:scroll={handleModulesScroll}
            on:wheel|passive={stopRestoringScroll}
            on:mousedown={stopRestoringScroll}
            on:transitionend={handleModulesTransitionEnd}
            bind:this={modulesElement}
    >
        <div bind:this={contentElement}>
            <slot>
                {#each modules as {name, enabled, description, aliases} (name)}
                    <Module {name} {enabled} {description} {aliases}/>
                {/each}
            </slot>
        </div>
    </div>
</div>

<style lang="scss">

  .panel {
    border-radius: 5px;
    width: 250px;
    position: absolute;
    overflow: hidden;
    box-shadow: 0 0 10px var(--clickgui-panel-shadow-color);
    top: clamp(0px,var(--panel-y),max(0px,100cqh - var(--panel-height)));
    left: clamp(0px,var(--panel-x),max(0px,100cqw - min(var(--drag-width),100cqw)));
    width:min(var(--drag-width),100cqw);
    &.docked { position:static; width:100%; }
    transition: none;
    user-select: none;
  }

  .title {
    display: grid;
    grid-template-columns: max-content 1fr max-content;
    align-items: center;
    column-gap: 12px;
    background-color: var(--clickgui-panel-header-background-color);
    border-bottom: solid 2px var(--clickgui-panel-header-border-color);
    padding: 10px 15px;
    cursor: grab;

    .category {
      font-size: 14px;
      color: var(--clickgui-text-color);
      font-weight: 500;
    }
  }

  .modules {
    transition: max-height 180ms cubic-bezier(0.23, 1, 0.32, 1);
    scroll-behavior: smooth;
    max-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    background-color: var(--clickgui-panel-body-background-color);

    &.expanded {
      max-height: 545px;
    }

    &::-webkit-scrollbar {
      width: 2px;
      height: 2px;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 2px;
    }
  }

  .expand-toggle {
    background-color: transparent;
    border: none;
    cursor: pointer;

    .icon {
      height: 12px;
      width: 12px;
      position: relative;

      &::before {
        content: "";
        position: absolute;
        background-color: var(--clickgui-panel-toggle-icon-color);
        transition: transform 0.2s cubic-bezier(0.23, 1, 0.32, 1);
        top: 0;
        left: 50%;
        width: 2px;
        height: 100%;
        margin-left: -1px;
      }

      &::after {
        content: "";
        position: absolute;
        background-color: var(--clickgui-panel-toggle-icon-color);
        transition: transform 0.2s cubic-bezier(0.23, 1, 0.32, 1);
        top: 50%;
        left: 0;
        width: 100%;
        height: 2px;
        margin-top: -1px;
      }

      &.expanded {
        &::before {
          transform: rotate(90deg);
        }

        &::after {
          transform: rotate(180deg);
        }
      }
    }
  }

  .panel { border-radius:var(--md-sys-shape-corner-lg,16px); background:var(--md-sys-color-surface-container); box-shadow:none; border:1px solid var(--md-sys-color-outline-variant); }
  .title { padding:0 4px 0 16px; min-height:48px; gap:12px; border:0; background:var(--md-sys-color-surface-container-high); }
  .title:active { cursor:grabbing; }
  .title > img { width:20px; height:20px; object-fit:contain; }
  .title .category { font:var(--md-sys-typescale-title-sm,500 14px/20px Roboto,sans-serif); color:var(--md-sys-color-on-surface); }
  .expand-toggle { width:44px; height:44px; border-radius:50%; display:grid; place-items:center; }
  .expand-toggle:hover { background:var(--m3-hover); }
  .expand-toggle .icon { width:9px; height:9px; border:solid currentColor; border-width:0 2px 2px 0; color:var(--md-sys-color-on-surface-variant); transform:translateY(-2px) rotate(45deg); transition:transform 150ms var(--m3-decel); }
  .expand-toggle .icon::before,.expand-toggle .icon::after { display:none; }
  .expand-toggle .icon.expanded { transform:translateY(2px) rotate(225deg); }
  .modules { scrollbar-width:thin; scrollbar-color:var(--md-sys-color-outline) transparent; background:var(--md-sys-color-surface-container); transition:max-height 200ms var(--m3-decel); }
  .modules.expanded { max-height:min(480px,max(120px,100cqh - 200px)); }
  @media(prefers-reduced-motion:reduce) { .modules { scroll-behavior:auto;transition:none; } }

</style>
