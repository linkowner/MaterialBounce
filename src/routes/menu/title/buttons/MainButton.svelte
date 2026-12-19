<script lang="ts">
    import {createEventDispatcher} from "svelte";

    import TitleButtonIcon from "./TitleButtonIcon.svelte";

    export let title: string;
    export let icon: string;




    const dispatch = createEventDispatcher();

import "@material/web/ripple/ripple.js";
</script>
<div class="destination">
    <button class="main-button" type="button" {title} on:mouseenter={() => dispatch("mouseenter")} on:focus={() => dispatch("mouseenter")} on:click={() => dispatch("click")}>
        <md-ripple></md-ripple>
        <span class="icon"><TitleButtonIcon {icon}/></span>
        <span>{title}</span>
    </button>
    <slot/>
</div>
<style>
.destination { display:flex; align-items:center; gap:8px; min-height:64px; background:var(--md-sys-color-surface-container-high); color:var(--md-sys-color-on-surface); border-radius:var(--md-sys-shape-corner-xs,4px); padding-inline-end:16px; }
.destination:first-child { border-start-start-radius:var(--md-sys-shape-corner-lg,16px); border-start-end-radius:var(--md-sys-shape-corner-lg,16px); }
.destination:last-child { border-end-start-radius:var(--md-sys-shape-corner-lg,16px); border-end-end-radius:var(--md-sys-shape-corner-lg,16px); }
.main-button { position:relative; border:none; background:none; color:inherit; font:var(--md-sys-typescale-title-md); text-align:start; min-height:64px; min-width:0; flex:1; display:flex; align-items:center; gap:16px; padding:0 24px; border-radius:inherit; cursor:pointer; }
.main-button:focus-visible { outline:3px solid var(--md-sys-color-secondary); outline-offset:-3px; }
.icon { color:var(--md-sys-color-primary); font-size:24px; width:24px; height:24px; }
</style>
