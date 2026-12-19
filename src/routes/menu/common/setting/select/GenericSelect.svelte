<script lang="ts">
    import {materialFade} from "../../materialFade";

    import {escapeLayer} from "../../../../../integration/escape";

    export let closeOnInternalClick: boolean;

    let expanded = false;
    let selectElement: HTMLElement;
    let headerElement: HTMLElement;

    function handleWindowClick(e: MouseEvent) {
        if (!selectElement.contains(e.target as Node)) {
            expanded = false;
        }
    }

    function handleSelectClick(e:MouseEvent) {
        if (closeOnInternalClick) {
            expanded = !expanded;
        } else {
            if (!expanded) {
                expanded = true;
            } else {
                expanded = !headerElement.contains(e.target as Node);
            }
        }
    }

    const layer = escapeLayer(() => expanded = false);
    $: layer.setOpen(expanded);
</script>

<svelte:window on:click={handleWindowClick}/>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="select" class:expanded bind:this={selectElement} on:click={handleSelectClick}>
    <button type="button" class="header" bind:this={headerElement} aria-expanded={expanded}>
        <span class="title">
            <slot name="title"/>
        </span>
        <img src="img/menu/icon-select-arrow.svg" alt="">
    </button>
    {#if expanded}
        <div class="options" transition:materialFade|global>
            <slot name="options"></slot>
        </div>
    {/if}
</div>

<style>
.select{position:relative;} .header {display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 16px;height:40px;border:1px solid var(--md-sys-color-outline);border-radius:var(--md-sys-shape-corner-sm,8px);background:transparent;color:var(--md-sys-color-on-surface);font:var(--md-sys-typescale-label-lg);cursor:pointer;} .header img{width:16px;} .expanded .header{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);} .options{position:absolute;top:calc(100% + 4px);left:0;min-width:max(100%,140px);z-index:5;max-height:min(42vh,300px);overflow:auto;border-radius:var(--md-sys-shape-corner-xs,4px);padding-block:8px;background:var(--md-sys-color-surface-container);box-shadow:var(--md-sys-elevation-shadow-2);}
</style>
