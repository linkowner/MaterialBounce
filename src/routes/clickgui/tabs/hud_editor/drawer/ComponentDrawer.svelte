<script lang="ts">
    import {onDestroy, onMount, tick, untrack} from "svelte";
    import {addComponent, getComponentCatalog, getMetadata} from "../../../../../integration/rest";
    import {escapeLayer} from "../../../../../integration/escape";
    import type {HudComponent, HudComponentCatalogEntry} from "../../../../../integration/types";
    import {convertToSpacedString} from "../../../../../theme/theme_config";
    import ComponentSettings from "../ComponentSettings.svelte";
    import DrawerHudComponent from "./DrawerHudComponent.svelte";

    let {components = [], selectedId, dragging = false, select, onCataloguePreview}: {
        components?: HudComponent[];
        selectedId?: string;
        dragging?: boolean;
        select: (id: string | undefined) => void;
        onCataloguePreview: (name: string | undefined) => void;
    } = $props();

    type Point = {x: number; y: number};
    type PendingAddition = {name: string; before: Set<string>};
    const positionKey = "material3.live.hud-dock-position";
    let dock = $state<HTMLElement>();
    let position = $state<Point>();
    let pointer: {id: number; at: Point; start: Point} | undefined;
    let moving = $state(false);
    let dockStatus = $state("");
    let catalogueOpen = $state(false);
    let cataloguePreviewId = $state<string>();
    let hidden = $state(false);
    let catalogue = $state.raw<HudComponentCatalogEntry[]>([]);
    let metadataId: string | undefined;
    let searchInput = $state<HTMLInputElement>();
    let addButton = $state<HTMLButtonElement>();
    let query = $state("");
    let loading = $state(false);
    let adding = $state(false);
    let error = $state("");
    let pending = $state.raw<PendingAddition>();
    let selectionEpoch = 0;
    let alive = true;
    onDestroy(() => { alive = false; });

    const needle = $derived(query.trim().toLowerCase());
    const filtered = $derived(catalogue.filter(component =>
        [component.name, convertToSpacedString(component.name), component.description].some(
            value => value?.toLowerCase().includes(needle)
        )
    ));
    const placed = $derived([...components].sort((a, b) => Number(!!b.settings.enabled) - Number(!!a.settings.enabled)));
    $effect(() => {
        const items = components;
        const request = pending;
        untrack(() => syncAddition(items, request));
    });

    $effect(() => {
        const id = selectedId;
        if (!id) return;
        untrack(() => {
            if (catalogueOpen) closeCatalogue();
            void tick().then(() => {
                if (alive && id === selectedId) {
                    dock?.querySelector('[aria-expanded="true"]')?.scrollIntoView({block:"nearest", behavior:"instant"});
                }
            });
        });
    });

    function syncAddition(items: HudComponent[], request: typeof pending) {
        if (!request) return;
        const added = items.find(item => item.name === request.name && item.settings.enabled && !request.before.has(item.id));
        if (added) {
            pending = undefined;
            closeCatalogue();
            const epoch = selectionEpoch;
            const selectionAtMatch = selectedId;
            void tick().then(() => {
                if (alive && selectionEpoch === epoch && selectedId === selectionAtMatch
                    && components.some(component => component.id === added.id)) {
                    select(added.id);
                }
            });
        }
    }

    function closeCatalogue() {
        catalogueOpen = false;
        cataloguePreviewId = undefined;
        onCataloguePreview(undefined);
    }

    async function back() {
        selectionEpoch++;
        const fromAdd = catalogueOpen;
        closeCatalogue();
        query = "";
        error = "";
        select(undefined);
        if (fromAdd) {
            await tick();
            addButton?.focus();
        }
    }

    const layer = escapeLayer(back);
    $effect(() => layer.setOpen(!hidden && (catalogueOpen || !!selectedId)));

    async function openCatalogue() {
        selectionEpoch++;
        select(undefined);
        catalogueOpen = true;
        cataloguePreviewId = undefined;
        query = "";
        error = "";
        loading = true;
        await tick();
        searchInput?.focus();

        try {
            metadataId ??= (await getMetadata()).id;
            const entries = await getComponentCatalog(metadataId);
            if (!Array.isArray(entries)) throw Error("Unexpected catalogue response");
            catalogue = entries.sort((a, b) => Number(b.canAdd) - Number(a.canAdd) || a.name.localeCompare(b.name));
        } catch {
            error = "Could not load widgets.";
        } finally {
            loading = false;
        }
    }

    function openExample(component: HudComponentCatalogEntry) {
        if (cataloguePreviewId === component.id) {
            cataloguePreviewId = undefined;
            onCataloguePreview(undefined);
        } else {
            cataloguePreviewId = component.id;
            onCataloguePreview(component.name);
        }
    }

    async function add(component: HudComponentCatalogEntry) {
        if (!component.canAdd || adding || pending) return;
        adding = true;
        error = "";
        pending = {name: component.name, before: new Set(components.filter(item => item.settings.enabled).map(item => item.id))};
        try {
            await addComponent(component.id);
            closeCatalogue();
        } catch {
            pending = undefined;
            error = "Could not add widget.";
        } finally {
            adding = false;
        }
    }

    function toggleRow(id: string) {
        selectionEpoch++;
        select(id === selectedId ? undefined : id);
    }

    function handleRemoved() {
        selectionEpoch++;
        select(undefined);
    }

    function showDock(shown: boolean) {
        hidden = !shown;
        if (hidden) closeCatalogue();
    }

    function windowPosition(): Point | undefined {
        const bounds = dock?.getBoundingClientRect();
        return bounds ? {x: bounds.x, y: bounds.y} : undefined;
    }

    function moveDock(point: Point) {
        const bounds = dock?.getBoundingClientRect();
        if (!bounds) return;
        const x = Math.round(Math.max(8, Math.min(window.innerWidth - bounds.width - 8, point.x)));
        const y = Math.round(Math.max(8, Math.min(window.innerHeight - bounds.height - 8, point.y)));
        if (position?.x !== x || position?.y !== y) position = {x, y};
    }

    function persistPosition() {
        if (!position) return;
        try { localStorage.setItem(positionKey, JSON.stringify(position)); } catch {}
    }

    onMount(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(positionKey) || "null") as Point | null;
            if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) moveDock(saved);
        } catch {}
        const observer = new ResizeObserver(() => {
            if (position && !pointer) moveDock(position);
        });
        if (dock) observer.observe(dock);
        // Some client WebViews do not forward pointer events after element
        // capture. Only a pointer that starts on our handle can move this dock.
        window.addEventListener("pointermove", continueDockDrag, {passive: false});
        window.addEventListener("pointerup", endDockDrag);
        window.addEventListener("pointercancel", endDockDrag);
        const blur = () => endDockDrag();
        window.addEventListener("blur", blur);
        return () => {
            endDockDrag();
            observer.disconnect();
            window.removeEventListener("pointermove", continueDockDrag);
            window.removeEventListener("pointerup", endDockDrag);
            window.removeEventListener("pointercancel", endDockDrag);
            window.removeEventListener("blur", blur);
        };
    });

    function startDockDrag(event: PointerEvent) {
        if (pointer || event.isPrimary === false || event.button !== 0 || !dock) return;
        const at = windowPosition();
        if (!at) return;
        event.preventDefault();
        (event.currentTarget as HTMLButtonElement).focus({preventScroll: true});
        pointer = {id: event.pointerId, at, start: {x: event.clientX, y: event.clientY}};
    }

    function continueDockDrag(event: PointerEvent) {
        if (!pointer || event.pointerId !== pointer.id) return;
        if (event.pointerType === "mouse" && event.buttons === 0) {
            endDockDrag();
            return;
        }
        if (event.cancelable) event.preventDefault();
        applyDockDelta(event.clientX, event.clientY);
    }

    function applyDockDelta(clientX: number, clientY: number) {
        if (!pointer) return;
        const x = clientX - pointer.start.x;
        const y = clientY - pointer.start.y;
        if (!moving && Math.hypot(x, y) < 4) return;
        moving = true;
        moveDock({x: pointer.at.x + x, y: pointer.at.y + y});
    }

    function finishDockPosition() {
        if (!position) return;
        persistPosition();
        dockStatus = `Panel position: ${position.x} from left, ${position.y} from top`;
    }

    function endDockDrag(event?: PointerEvent) {
        if (!pointer || (event && event.pointerId !== pointer.id)) return;
        const at = pointer.at;
        if (event?.type === "pointerup") applyDockDelta(event.clientX, event.clientY);
        pointer = undefined;
        if (moving && position && (position.x !== at.x || position.y !== at.y)) finishDockPosition();
        moving = false;
    }

    function moveByArrow(event: KeyboardEvent) {
        if (pointer || event.ctrlKey || event.altKey || event.metaKey) return;
        const delta: Record<string, Point> = {
            ArrowLeft: {x: -1, y: 0}, ArrowRight: {x: 1, y: 0},
            ArrowUp: {x: 0, y: -1}, ArrowDown: {x: 0, y: 1}
        };
        if (event.key === "Home") {
            event.preventDefault();
            event.stopPropagation();
            position = undefined;
            dockStatus = "Panel returned to its default position.";
            try { localStorage.removeItem(positionKey); } catch {}
            return;
        }
        const vector = delta[event.key];
        const at = windowPosition();
        if (!vector || !at) return;
        event.preventDefault();
        event.stopPropagation();
        const step = event.shiftKey ? 40 : 10;
        moveDock({x: at.x + vector.x * step, y: at.y + vector.y * step});
        finishDockPosition();
    }
</script>

<svelte:window onresize={() => {if (position) moveDock(position);}} />

<aside class="widget-dock" class:dragging class:moving bind:this={dock} aria-label="HUD widgets"
       style:left={position ? position.x + "px" : undefined} style:top={position ? position.y + "px" : undefined}
       style:right={position ? "auto" : undefined} style:bottom={position ? "auto" : undefined}>
    {#if hidden}
        <button type="button" class="tonal show" onclick={() => showDock(true)}>Show widgets</button>
    {:else}
        <div class="dock-card">
            <header>
                <button class="move-handle" type="button" aria-label="Move widgets panel"
                        title="Drag to move. Arrow keys move the panel; Home resets its position."
                        onpointerdown={startDockDrag} onkeydown={moveByArrow}><span aria-hidden="true"></span></button>
                <h2>{catalogueOpen ? "Add widget" : "Widgets"}</h2>
                <button type="button" class="text-button" onclick={() => showDock(false)}>Hide</button>
            </header>

            <div class="dock-body">
                {#if !catalogueOpen}
                    {#if pending}
                        <p class="status" role="status">Adding widget…</p>
                    {/if}
                    {#if placed.length}
                        <ul aria-label="Placed widgets">
                            {#each placed as component (component.id)}
                                <li class:opened={selectedId === component.id}>
                                    <button type="button" class="widget-row" aria-expanded={selectedId === component.id}
                                            onclick={() => toggleRow(component.id)}>
                                        <span>{convertToSpacedString(component.name)}</span>
                                        {#if !component.settings.enabled}<span class="state-label">Inactive</span>{/if}
                                        <span class="expand-icon" aria-hidden="true"></span>
                                    </button>
                                    {#if selectedId === component.id}
                                        <ComponentSettings name={component.name} id={component.id}
                                                           description={component.description}
                                                           active={!!component.settings.enabled} onremoved={handleRemoved}/>
                                    {/if}
                                </li>
                            {/each}
                        </ul>
                    {:else if !pending}
                        <p class="status">No widgets placed.</p>
                    {/if}
                {:else}
                    <div class="search">
                        <input type="search" aria-label="Search widgets" placeholder="Search widgets"
                               bind:this={searchInput} bind:value={query}>
                    </div>
                    {#if loading}
                        <p class="status" role="status">Loading widgets…</p>
                    {:else if error}
                        <p class="status" role="status">{error}</p>
                    {:else if !filtered.length}
                        <p class="status">No matching widgets.</p>
                    {:else}
                        <ul aria-label="Available widgets">
                            {#each filtered as component (component.id)}
                                <li><DrawerHudComponent {component} {adding} selected={cataloguePreviewId === component.id}
                                                        onpreview={openExample} onselect={add}/></li>
                            {/each}
                        </ul>
                    {/if}
                {/if}
            </div>

            <footer>
                {#if catalogueOpen}
                    <button class="tonal" type="button" onclick={back}>Back to widgets</button>
                {:else}
                    <button class="filled" type="button" bind:this={addButton} onclick={openCatalogue} disabled={!!pending}>Add widget</button>
                {/if}
            </footer>
        </div>
    {/if}
    <output class="sr-only" aria-live="polite">{dockStatus}</output>
</aside>

<style>
    .widget-dock {
        position: fixed;
        inset-block-start: max(72px, calc(20px + 56px * var(--editor-scale, 1)));
        inset-inline-end: 16px;
        z-index: 9999;
        color: var(--md-sys-color-on-surface);
        transition: opacity var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
    }
    .widget-dock.dragging { opacity:.14; pointer-events:none; }
    .widget-dock.moving { user-select:none; }
    .sr-only { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .dock-card {
        display:flex; flex-direction:column; width:clamp(256px,30vw,344px);
        max-height:min(520px,calc(100dvh - max(72px,20px + 56px * var(--editor-scale,1)) - 16px)); overflow:hidden;
        background:var(--md-sys-color-surface-container); border:1px solid var(--md-sys-color-outline-variant);
        border-radius:var(--md-sys-shape-corner-lg); box-shadow:var(--md-sys-elevation-shadow-2);
    }
    header, footer { display:flex; flex:0 0 auto; align-items:center; gap:8px; padding:8px 12px; }
    header { min-height:56px; padding-inline-start:8px; }
    footer { border-top:1px solid var(--md-sys-color-outline-variant); }
    h2 { font:var(--md-sys-typescale-title-lg); flex:1; min-width:0; overflow-wrap:anywhere; }
    .dock-body { overflow:auto; min-height:0; }
    ul { list-style:none; padding:0 8px 8px; }
    li { border-radius:var(--md-sys-shape-corner-md); }
    li.opened { margin-block:2px; background:var(--md-sys-color-surface-container-high); }
    button, input { font:var(--md-sys-typescale-label-lg); color:inherit; }
    button { border:0; background:transparent; cursor:pointer; }
    button:disabled { opacity:var(--md-sys-state-disabled-state-layer-opacity); cursor:default; }
    button:focus-visible, input:focus-visible { outline:2px solid var(--md-sys-color-primary); outline-offset:-2px; }
    .text-button, .move-handle {
        height:40px; flex:0 0 auto; color:var(--md-sys-color-primary); padding:0 12px; border-radius:var(--md-sys-shape-corner-full);
    }
    .text-button:hover, .move-handle:hover, .widget-row:hover { background:color-mix(in srgb,currentColor 8%,transparent); }
    .move-handle { width:40px; padding:0; display:grid; place-items:center; cursor:grab; touch-action:none; }
    .moving .move-handle { cursor:grabbing; }
    .move-handle span {
        background:radial-gradient(circle,currentColor 1.4px,transparent 1.6px) 0 0 / 6px 6px;
        width:12px; height:18px;
    }
    .expand-icon {
        flex:0 0 auto; width:8px; height:8px; margin-inline:2px 4px; border-inline-end:2px solid currentColor;
        border-block-end:2px solid currentColor; transform:rotate(45deg); color:var(--md-sys-color-on-surface-variant);
        transition:transform var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
    }
    .opened .expand-icon { transform:rotate(225deg); }
    .widget-row {
        display:flex; align-items:center; gap:8px; min-height:48px; width:100%; padding:8px 12px;
        border-radius:var(--md-sys-shape-corner-md); text-align:start; font:var(--md-sys-typescale-body-lg);
    }
    .widget-row > span:first-child { flex:1; }
    .opened .widget-row { background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container); }
    .state-label { color:var(--md-sys-color-on-surface-variant); font:var(--md-sys-typescale-label-md); }
    .filled, .tonal {
        height:40px; padding:0 20px; border-radius:var(--md-sys-shape-corner-full);
        background:var(--md-sys-color-primary); color:var(--md-sys-color-on-primary);
    }
    .filled { width:100%; }
    .filled:not(:disabled):hover { background:color-mix(in srgb,var(--md-sys-color-on-primary) 8%,var(--md-sys-color-primary)); }
    .tonal { background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container); }
    .tonal:hover { background:color-mix(in srgb,var(--md-sys-color-on-secondary-container) 8%,var(--md-sys-color-secondary-container)); }
    .search { position:sticky; top:0; z-index:1; padding:4px 12px 8px; background:var(--md-sys-color-surface-container); }
    .search input {
        width:100%; height:48px; padding:0 16px; font:var(--md-sys-typescale-body-md); border-radius:var(--md-sys-shape-corner-full);
        border:0; background:var(--md-sys-color-surface-container-highest);
    }
    .search input::placeholder { color:var(--md-sys-color-on-surface-variant); }
    .status { padding:8px 16px 16px; color:var(--md-sys-color-on-surface-variant); font:var(--md-sys-typescale-body-md); }
    @media (max-width:600px), (max-height:500px) {
        .widget-dock { inset-inline-end:8px; inset-block-start:auto; inset-block-end:8px; }
        .dock-card { width:min(300px,calc(100vw - 16px)); max-height:min(420px,56dvh); }
    }
    @media (prefers-reduced-motion:reduce) { .widget-dock,.expand-icon { transition:none; } }
</style>
