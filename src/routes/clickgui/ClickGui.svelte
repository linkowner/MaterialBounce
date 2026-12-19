<script lang="ts">
    import {duration, decelerate} from "./material-motion";
    import type {Module as ModuleData} from "../../integration/types";
    import type {ModuleToggleEvent} from "../../integration/events";
    import "./material-controls.css";
    import Module from "./Module.svelte";
    import ModuleInspector from "./ModuleInspector.svelte";
    import MarketplacePane from "./utilities/MarketplacePane.svelte";
    import themeManifest from "../../../public/metadata.json";
    import GlobalSettings from "./GlobalSettings.svelte";
    import Search from "./Search.svelte";
    import {fade} from "svelte/transition";
    import {onMount, tick, untrack} from "svelte";
    import {getCategories, getModules} from "../../integration/rest";
    import {groupByCategory} from "../../integration/util";
    import {listen} from "../../integration/ws";
    import {persistentDataLoaded, setItem} from "../../integration/persistent_storage";
    import {description, highlightModuleName} from "./clickgui_store";
    import ScaledClickGuiContent from "./ScaledClickGuiContent.svelte";
    import StudioWindow from "./StudioWindow.svelte";

    const SETTINGS = "$settings";
    const THEMES = "$themes";
    const CONFIGS = "$configs";
    const CATEGORY_KEY = "material3-studio.category";
    const LAST_CATEGORY_KEY = "material3-single.category";
    const FALLBACK_ICON = "img/clickgui/icon-client.svg";
    const SETTINGS_ID = "studio-inspector";

    let modules = $state<ModuleData[]>([]);
    let icons = $state<Record<string, string>>({});
    let active = $state("");
    let selection = $state("");
    let ready = $state(false);
    let compactDetail = $state(false);
    let categoryInteracted = false;

    const groups = $derived(groupByCategory(modules));
    const categories = $derived(ready ? [...Object.keys(groups), SETTINGS, THEMES, CONFIGS] : []);
    const marketplace = $derived(active === THEMES ? "themes" : active === CONFIGS ? "configs" : undefined);
    const utility = $derived(active === SETTINGS || marketplace !== undefined);
    const categoryLabel = (key: string) => key === SETTINGS ? "Settings"
        : key === THEMES ? "Themes" : key === CONFIGS ? "Configs" : key;
    const categoryIcon = (key: string) => key === SETTINGS ? FALLBACK_ICON
        : icons[key] ?? "img/clickgui/icon-" + key.toLowerCase() + ".svg";
    const visible = $derived(groups[active] ?? []);
    const selected = $derived(visible.find((module) => module.name === selection) ?? visible[0]);

    let nav: HTMLElement;
    let list: HTMLDivElement;
    let inspector = $state<HTMLDivElement>();
    let compactBack = $state<HTMLButtonElement>();
    const listScroll = new Map<string, number>();
    const selectedByCategory = new Map<string, string>();

    function savedCategory() {
        const saved = localStorage.getItem(CATEGORY_KEY) ?? localStorage.getItem(LAST_CATEGORY_KEY);
        return saved && saved !== THEMES && saved !== CONFIGS && categories.includes(saved) ? saved : categories[0];
    }

    function restoreCategory() {
        active = savedCategory();
        compactDetail = false;
    }

    onMount(() => {
        let alive = true;
        void persistentDataLoaded.then(() => {
            if (alive && ready && !categoryInteracted) restoreCategory();
        });

        void getModules().then((items) => {
            if (!alive) return;
            if (Array.isArray(items)) modules = items;
            ready = true;
            restoreCategory();
        }, () => {
            if (alive) { ready = true; active = SETTINGS; }
        });

        void getCategories().then((entries) => {
            if (alive && Array.isArray(entries)) icons = Object.fromEntries(
                entries.filter((category) => category.icon).map((category) => [category.name, category.icon!]),
            );
        }, () => { /* Keep bundled fallback icons. */ });

        return () => { alive = false; description.set(null); highlightModuleName.set(null); };
    });

    listen("moduleToggle", (e: ModuleToggleEvent) => {
        const module = modules.find((item) => item.name === e.moduleName);
        if (module) module.enabled = e.enabled;
    });

    async function selectCategory(category: string, fromSearch = false) {
        if (!categories.includes(category) || category === active) return;
        if (list) listScroll.set(active, list.scrollTop);
        if (!fromSearch) highlightModuleName.set(null);
        active = category;
        selection = selectedByCategory.get(category) ?? "";
        compactDetail = false;
        categoryInteracted = true;
        // Never reopen the read-only catalogue automatically on a later launch.
        if (category !== THEMES && category !== CONFIGS) void setItem(CATEGORY_KEY, category);
        await tick();
        if (list && active === category) list.scrollTop = listScroll.get(category) ?? 0;
    }

    async function selectModule(name: string, fromSearch = false) {
        if (visible.every((module) => module.name !== name)) return;
        selectedByCategory.set(active, name);
        const changed = selected?.name !== name;
        selection = name;
        if (!fromSearch && list?.offsetWidth) listScroll.set(active, list.scrollTop);
        compactDetail = true;
        if (changed && inspector) inspector.scrollTop = 0;
        await tick();
        if (!fromSearch && compactBack?.offsetWidth) compactBack.focus({preventScroll:true});
    }

    function revealListRow(button: HTMLButtonElement, animate: boolean) {
        const bounds = list.getBoundingClientRect();
        const item = button.getBoundingClientRect();
        if (item.top >= bounds.top && item.bottom <= bounds.bottom) return;
        // Scroll only the module list; deliberately leave the toolbar and the native search focus in place.
        const scale = list.clientHeight ? bounds.height / list.clientHeight : 1;
        list.scrollTo({
            top: list.scrollTop + (item.top - bounds.top - (bounds.height - item.height) / 2) / scale,
            behavior: animate && duration(150) ? "smooth" : "instant",
        });
    }

    async function locate(module: ModuleData) {
        await selectCategory(module.category, true);
        await selectModule(module.name, true);
        const button = list?.querySelector<HTMLButtonElement>(`[data-module="${CSS.escape(module.name)}"]`);
        if (button?.offsetWidth) revealListRow(button, true);
    }

    $effect(() => {
        const target = $highlightModuleName;
        if (!target) return;
        const module = modules.find((item) => item.name === target);
        if (module) untrack(() => void locate(module));
    });

    async function backToList() {
        compactDetail = false;
        await tick();
        if (list) list.scrollTop = listScroll.get(active) ?? list.scrollTop;
        const button = selected
            ? list?.querySelector<HTMLButtonElement>(`[data-module="${CSS.escape(selected.name)}"]`)
            : undefined;
        (button ?? nav?.querySelector<HTMLButtonElement>(".current"))?.focus({preventScroll:true});
        if (button?.offsetWidth) revealListRow(button, false);
    }

    function moveModuleFocus(event: KeyboardEvent, index: number) {
        const buttons = list?.querySelectorAll<HTMLButtonElement>("button[data-module]");
        const grid = list?.querySelector(".module-stack");
        if (!buttons?.length || !grid) return;
        const two = getComputedStyle(grid).gridTemplateColumns.split(/ +/).length > 1;
        if (!two) { handleNav(event, buttons, index); return; }
        let next: number;
        switch (event.key) {
            case "ArrowUp": next = index - 2; break;
            case "ArrowDown": next = index + 2; break;
            case "ArrowLeft": next = index % 2 ? index - 1 : index; break;
            case "ArrowRight": next = index % 2 ? index : index + 1; break;
            case "Home": next = 0; break;
            case "End": next = buttons.length - 1; break;
            default: return;
        }
        event.preventDefault();
        (buttons[next] ?? buttons[index]).focus();
    }

    function handleNav(event: KeyboardEvent, buttons: NodeListOf<HTMLButtonElement> | undefined, index: number, activate?: (index: number) => void) {
        if (!buttons?.length) return;
        let next;
        switch (event.key) {
            case "ArrowUp": next = (index + buttons.length - 1) % buttons.length; break;
            case "ArrowDown": next = (index + 1) % buttons.length; break;
            case "Home": next = 0; break;
            case "End": next = buttons.length - 1; break;
            default: return;
        }
        event.preventDefault();
        activate?.(next);
        buttons[next].focus();
    }
</script>

{#snippet toolbar()}
    <div class="search-cell" hidden={!!marketplace}>
        <Search modules={structuredClone($state.snapshot(modules))} available={!marketplace} embedded/>
    </div>
{/snippet}

<ScaledClickGuiContent>
    <div class="clickgui" transition:fade|global={{easing: decelerate, duration: duration(150)}}>
        <StudioWindow {toolbar}>
            <div class="studio-board" class:detail-open={compactDetail}>
                <nav class="categories" aria-label="Categories" bind:this={nav}>
                    {#each categories as category, index (category)}
                        {#if category === SETTINGS}<div class="nav-divider" aria-hidden="true"></div>{/if}
                        <button class="category" class:current={active === category} type="button"
                                title={categoryLabel(category)} aria-current={active === category ? "true" : undefined}
                                aria-controls="studio-module-list" tabindex={active === category ? 0 : -1}
                                onclick={() => selectCategory(category)}
                                onkeydown={(event) => handleNav(event, nav?.querySelectorAll(".category"), index, (next) => {
                                    const target = categories[next];
                                    // Focusing a catalogue entry is not a request to read it.
                                    if (target !== THEMES && target !== CONFIGS) void selectCategory(target);
                                })}>
                            {#if category === THEMES || category === CONFIGS}
                                <span class="md-icon nav-icon" aria-hidden="true">{category === THEMES ? "palette" : "description"}</span>
                            {:else}
                                <img src={categoryIcon(category)} alt="" draggable="false" onerror={(event) => {
                                    const icon = event.currentTarget as HTMLImageElement;
                                    if (!icon.src.endsWith(FALLBACK_ICON)) icon.src = FALLBACK_ICON;
                                }}/>
                            {/if}
                            <span>{categoryLabel(category)}</span>
                        </button>
                    {/each}
                </nav>
                <section class="pane modules-pane" class:utility aria-labelledby="selected-category-heading">
                    <header class="pane-header"><h2 id="selected-category-heading">{active ? categoryLabel(active) : ""}</h2></header>
                    <div class="module-list" class:catalogue={!!marketplace} id="studio-module-list" bind:this={list}>
                        {#key active}
                            {#if marketplace}
                                <MarketplacePane kind={marketplace} currentTheme={themeManifest}/>
                            {:else if active === SETTINGS}
                                <GlobalSettings/>
                            {:else}
                                <div class="module-stack" in:fade={{easing: decelerate, duration: duration(150)}}>
                                    {#each visible as module, index (module.name)}
                                        <Module name={module.name} enabled={module.enabled} description={module.description} aliases={module.aliases}
                                                selected={selected?.name === module.name} inspected={SETTINGS_ID}
                                                onselect={() => selectModule(module.name)}
                                                onrowkey={(event) => moveModuleFocus(event, index)}/>
                                    {/each}
                                </div>
                            {/if}
                        {/key}
                    </div>
                </section>
                {#if !utility}
                <section class="pane inspector" id={SETTINGS_ID} aria-labelledby="studio-inspector-heading">
                    <header class="pane-header">
                        <button class="back" type="button" aria-label="Back" title="Back"
                                bind:this={compactBack} onclick={backToList}>
                            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z"/>
                            </svg>
                        </button>
                        <h2 id="studio-inspector-heading">Settings</h2>
                    </header>
                    <div class="inspector-scroll" bind:this={inspector}>
                        {#if selected}
                            {#key selected.name}
                                <div in:fade={{easing: decelerate, duration: duration(150)}}>
                                    <ModuleInspector module={selected}/>
                                </div>
                            {/key}
                        {/if}
                    </div>
                </section>
                {/if}
            </div>
        </StudioWindow>
    </div>
</ScaledClickGuiContent>

<style>
    .clickgui { position:absolute; inset:0; overflow:clip; }
    .search-cell { --studio-search-height:var(--md-sys-space-700); position:relative; width:100%; min-width:0; height:var(--studio-search-height); }
    .studio-board {
        display:grid; grid-template-columns:minmax(132px,16.5%) minmax(208px,.92fr) minmax(252px,1.08fr);
        min-width:0; min-height:0; height:100%; width:100%;
        background:var(--md-sys-color-surface-container-low);
        color:var(--md-sys-color-on-surface);
    }
    .categories {
        display:flex; flex-direction:column; gap:var(--md-sys-space-50); min-height:0; min-width:0;
        padding:var(--md-sys-space-150) var(--md-sys-space-100);
        background:var(--md-sys-color-surface-container); overflow:auto;
        border-inline-end:1px solid var(--md-sys-color-outline-variant);
    }
    .category {
        flex:none; appearance:none; border:0; border-radius:var(--md-sys-shape-corner-full);
        min-height:56px; padding:0 var(--md-sys-space-150); display:flex; align-items:center;
        gap:var(--md-sys-space-100); text-align:start; cursor:pointer;
        font:var(--md-sys-typescale-label-lg);
        color:var(--md-sys-color-on-surface-variant); background:transparent;
        transition:background-color var(--md-sys-motion-duration-short3) var(--m3-decel);
    }
    .nav-divider { flex:none; height:1px; margin:var(--md-sys-space-50) var(--md-sys-space-100); background:var(--md-sys-color-outline-variant); }
    .category > .nav-icon { flex:none; font:400 24px/1 "Material Symbols"; }
    .category > img { display:block; flex:none; width:24px; height:24px; object-fit:contain; }
    .category > span { min-width:0; overflow:hidden; text-overflow:ellipsis; }
    .category:hover { background:var(--m3-hover); }
    .category.current {
        color:var(--md-sys-color-on-secondary-container); background:var(--md-sys-color-secondary-container);
    }
    .category.current:hover {
        background:color-mix(in srgb,var(--md-sys-color-on-secondary-container) 8%,var(--md-sys-color-secondary-container));
    }
    .pane { display:flex; flex-direction:column; min-height:0; min-width:0; overflow:hidden; }
    .modules-pane { container:studio-module-pane / inline-size; border-inline-end:1px solid var(--md-sys-color-outline-variant); }
    .modules-pane.utility { grid-column:2/-1; border-inline-end:0; }
    .module-list.catalogue { display:flex; flex-direction:column; overflow:hidden; padding-bottom:var(--md-sys-space-150); }
    .pane-header {
        flex:none; display:flex; align-items:center; gap:var(--md-sys-space-100);
        min-height:56px; padding-inline:var(--md-sys-space-250);
        border-bottom:1px solid var(--md-sys-color-outline-variant);
    }
    .pane-header h2 { font:var(--md-sys-typescale-title-md); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .module-list,.inspector-scroll,.categories {
        scrollbar-width:thin; scrollbar-color:var(--md-sys-color-outline) transparent; overscroll-behavior:contain;
    }
    .module-list,.inspector-scroll {
        min-height:0; min-width:0; flex:1; overflow:auto;
        padding:var(--md-sys-space-150) var(--md-sys-space-200) var(--md-sys-space-600);
    }
    .module-stack { display:grid;grid-template-columns:minmax(0,1fr);border-radius:var(--md-sys-shape-corner-lg);overflow:clip; }
    .module-stack :global(.module + .module) { border-top:1px solid var(--md-sys-color-outline-variant); }
    .back {
        display:none; width:40px; height:40px; flex:none; place-items:center;
        appearance:none; border:0; border-radius:var(--md-sys-shape-corner-full);
        color:var(--md-sys-color-on-surface); background:transparent; cursor:pointer;
    }
    .back:hover { background:var(--m3-hover); }
    @container studio-module-pane (min-width:520px) {
        .module-stack {
            grid-template-columns:repeat(2,minmax(0,1fr));
            gap:var(--md-sys-space-100);
        }
        .module-stack :global(.module) { border-radius:var(--md-sys-shape-corner-md); }
        .module-stack :global(.module + .module) { border-top:0; }
    }
    @container studio-window (min-width:821px) {
        /* Align the docked search with the content pane, not with the category drawer. */
        .clickgui :global(.studio-window__bar) {
            display:grid;
            grid-template-columns:max(132px,16.5cqw) minmax(0,1fr);
            column-gap:0;
        }
        .clickgui :global(.studio-window__move) { justify-self:start; }
        .search-cell { max-width:720px; }
    }
    @container studio-window (max-height:340px) {
        .search-cell { --studio-search-height:var(--md-sys-space-600); }
    }
    @container studio-window (max-width:820px) {
        .studio-board { grid-template-columns:88px minmax(176px,.9fr) minmax(216px,1.1fr); }
        .category {
            flex-direction:column; justify-content:center; text-align:center;
            gap:0; padding:var(--md-sys-space-50); border-radius:var(--md-sys-shape-corner-md);
            font:var(--md-sys-typescale-label-sm);
        }
        .category > span { max-width:100%; overflow-wrap:anywhere; }
        .module-list,.inspector-scroll,.pane-header { padding-inline:var(--md-sys-space-100); }
    }
    @container studio-window (max-width:620px) {
        .studio-board { grid-template-columns:72px minmax(0,1fr); }
        .studio-board:not(.detail-open) .inspector,.studio-board.detail-open .categories,
        .studio-board.detail-open .modules-pane { display:none; }
        .studio-board.detail-open .inspector { grid-column:1/-1; }
        .back { display:grid; }
        .modules-pane { border-inline-end:0; }
    }
</style>
