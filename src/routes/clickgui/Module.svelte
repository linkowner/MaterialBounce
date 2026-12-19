<script lang="ts">
    import {englishModuleDescription} from "../../theme/english";
    import type {MdSwitch} from "@material/web/switch/switch.js";
    import "@material/web/switch/switch.js";
    import {setModuleEnabled} from "../../integration/rest";
    import {convertToSpacedString, spaceSeperatedNames} from "../../theme/theme_config";

    export let name: string;
    export let enabled: boolean;
    export let description: string;
    export let aliases: string[];
    export let selected = false;
    export let inspected = "";
    export let onselect: (() => void) | undefined = undefined;
    export let onrowkey: ((event: KeyboardEvent) => void) | undefined = undefined;

    function select() { onselect?.(); }
    function onToggle(event: Event) {
        (event.currentTarget as MdSwitch).selected = enabled;
        void setModuleEnabled(name, !enabled);
    }

    $: title = $spaceSeperatedNames ? convertToSpacedString(name) : name;
    $: summary = englishModuleDescription(name, description) +
        (aliases.length ? ` (aka ${aliases.map((alias) => $spaceSeperatedNames ? convertToSpacedString(alias) : alias).join(", ")})` : "");
</script>

<div class="module" class:selected>
    <button type="button" class="name" class:enabled data-module={name}
            aria-current={selected ? "true" : undefined} aria-controls={inspected || undefined}
            title={summary || title} on:click={select} on:contextmenu|preventDefault={select}
            on:keydown={(event) => onrowkey?.(event)}>
        <span>{title}</span>
    </button>
    <md-switch selected={enabled} aria-label={title} on:change={onToggle}></md-switch>
</div>

<style>
    .module {
        position:relative; display:grid; grid-template-columns:minmax(0,1fr) 52px;
        min-height:56px; align-items:center; gap:var(--md-sys-space-100);
        padding:0 var(--md-sys-space-150) 0 var(--md-sys-space-200);
        color:var(--md-sys-color-on-surface); background:var(--md-sys-color-surface-container);
        transition:background-color var(--md-sys-motion-duration-short3) var(--m3-decel);
    }
    .module.selected {
        background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container);
    }
    .name {
        position:relative; display:flex; text-align:start; align-items:center;
        min-height:56px; min-width:0; border:0; background:transparent; color:inherit; cursor:pointer;
        font:var(--md-sys-typescale-body-lg);
    }
    .module .name:focus-visible { outline:none !important; }
    .name:focus-visible > span {
        text-decoration:underline; text-underline-offset:0.2em; text-decoration-thickness:1px;
    }
    .name > span { min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    md-switch { position:relative; z-index:1; justify-self:end; }
</style>
