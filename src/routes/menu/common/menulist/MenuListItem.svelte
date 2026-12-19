<script lang="ts">
    import {createEventDispatcher} from "svelte";
    import RippleLoader from "../RippleLoader.svelte";

    export let image: string;
    export let imageText: string | null = null;
    export let imageTextBackgroundColor: string | null = null;
    export let title: string;
    export let favorite = false;
    export let dimmed = false;

    const dispatch = createEventDispatcher();

    let previewImageLoaded = false;
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="menu-list-item" class:dimmed on:dblclick={() => dispatch("dblclick")}>
    <div class="image">
        {#if !previewImageLoaded}
            <div class="loader">
                <RippleLoader />
            </div>
        {/if}
        <img class="preview" on:load={() => previewImageLoaded = true} src={image} alt="preview">
        <span class="text" class:visible={imageText !== null && imageTextBackgroundColor !== null}
              style="background-color: {imageTextBackgroundColor};">{imageText}</span>
        {#if favorite}
            <img class="favorite-mark" src="img/menu/icon-favorite-mark.svg" alt="fav">
        {/if}
    </div>
    <div class="title">
        <span class="text">{title}</span>
        <slot name="tag"/>
    </div>
    <div class="subtitle">
        <slot name="subtitle"/>
    </div>
    <div class="buttons">
        <div class="active">
            <slot name="active-visible"/>
        </div>

        <slot name="always-visible"/>
    </div>
</div>

<style>
.menu-list-item{display:grid;grid-template:"a b c" auto "a d c" auto / auto minmax(0,1fr) max-content;gap:0 16px;align-items:center;min-height:72px;flex-shrink:0;padding:8px 16px;background:var(--md-sys-color-surface-container-high);border-radius:var(--md-sys-shape-corner-xs,4px);color:var(--md-sys-color-on-surface);} .menu-list-item:hover,.menu-list-item:focus-within{background:var(--md-sys-color-surface-container-highest);} .image{position:relative;grid-area:a; width:40px;height:40px;} .image .preview{width:100%;height:100%;border-radius:var(--md-sys-shape-corner-sm,8px);image-rendering:pixelated;} .dimmed .preview{filter:grayscale(100%);opacity:.55;} .image .loader{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;} .image .text{display:none;position:absolute;right:0;bottom:0;padding:0 4px;font:var(--md-sys-typescale-label-sm);border-radius:8px;} .image .text.visible{display:block;} .favorite-mark{position:absolute;right:-4px;top:-4px;width:16px;height:16px;} .title{grid-area:b;align-self:end;display:flex;align-items:center;flex-wrap:wrap;gap:4px;overflow-wrap:anywhere;} .title .text{font:var(--md-sys-typescale-body-lg);} .subtitle{grid-area:d;align-self:start;color:var(--md-sys-color-on-surface-variant);font:var(--md-sys-typescale-body-md);overflow-wrap:anywhere;} .buttons{grid-area:c;display:flex;align-items:center;flex-wrap:wrap;justify-content:end;max-width:320px;} .buttons .active{display:flex;opacity:.72;} .menu-list-item:hover .active,.menu-list-item:focus-within .active{opacity:1;} @media(max-width:600px){.menu-list-item{grid-template:"a b" auto "a d" auto ". c" auto / auto minmax(0,1fr);}.buttons{justify-self:end;}}
</style>
