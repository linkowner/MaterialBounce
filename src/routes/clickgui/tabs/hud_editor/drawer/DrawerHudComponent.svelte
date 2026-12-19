<script lang="ts">
    import type {HudComponentCatalogEntry} from "../../../../../integration/types";
    import {convertToSpacedString} from "../../../../../theme/theme_config";

    export let component: HudComponentCatalogEntry;
    export let adding = false;
    export let selected = false;
    export let onpreview: (component: HudComponentCatalogEntry) => void;
    export let onselect: (component: HudComponentCatalogEntry) => void;
</script>

<div class="catalog-row" class:selected>
    <button class="preview-control" type="button" aria-pressed={selected}
            aria-label={"Preview " + convertToSpacedString(component.name)} on:click={() => onpreview(component)}>
        <span class="name">{convertToSpacedString(component.name)}</span>
        {#if component.description}<span class="description">{component.description}</span>{/if}
    </button>
    <button type="button" class="action" disabled={adding || !component.canAdd}
            aria-label={"Add " + convertToSpacedString(component.name)} on:click={() => onselect(component)}>
        {component.canAdd ? "Add" : "Added"}
    </button>
</div>

<style>
    .catalog-row { width:100%; min-height:64px; display:flex; align-items:center; gap:4px; padding:4px;
        border-radius:var(--md-sys-shape-corner-sm); color:var(--md-sys-color-on-surface); }
    .catalog-row.selected { background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container); }
    button { border:0; background:transparent; color:inherit; cursor:pointer; }
    button:not(:disabled):hover { background:color-mix(in srgb,currentColor 8%,transparent); }
    button:focus-visible { outline:2px solid var(--md-sys-color-primary); outline-offset:-2px; }
    button:disabled { cursor:default; }
    .preview-control { display:grid; justify-items:start; min-width:0; flex:1; text-align:start; padding:6px 8px; border-radius:var(--md-sys-shape-corner-sm); }
    .name { font:var(--md-sys-typescale-body-lg); overflow-wrap:anywhere; }
    .description { color:var(--md-sys-color-on-surface-variant); font:var(--md-sys-typescale-body-sm); }
    .action { color:var(--md-sys-color-primary); font:var(--md-sys-typescale-label-md); min-height:40px; padding-inline:12px; border-radius:var(--md-sys-shape-corner-full); }
    .action:disabled { color:var(--md-sys-color-on-surface-variant); }
</style>
