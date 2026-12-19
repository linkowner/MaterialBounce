<script lang="ts">
    import {createEventDispatcher} from "svelte";
    import CircleLoader from "./CircleLoader.svelte";

    export let label: string;
    export let selectedName = "";
    export let loading = false;
    export let loadingLabel = "Loading...";
    export let error = "";

    let dragging = false;

    const dispatch = createEventDispatcher<{
        click: void;
        drop: File[];
    }>();

    function handleDragLeave(e: DragEvent) {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) {
            dragging = false;
        }
    }

    function handleDrop(e: DragEvent) {
        dragging = false;
        const files = Array.from(e.dataTransfer?.files ?? []);
        if (files.length > 0 && !loading) {
            dispatch("drop", files);
        }
    }

    function handleClick() {
        if (!loading) {
            dispatch("click");
        }
    }
</script>

<button
    type="button"
    class="dropzone"
    class:dragging
    class:error
    aria-disabled={loading}
    on:dragover|preventDefault={() => dragging = !loading}
    on:dragleave={handleDragLeave}
    on:drop|preventDefault={handleDrop}
    on:click={handleClick}
>
    {#if loading}
        <CircleLoader/>
    {/if}
    <img class="icon" src="img/menu/icon-plus-circle.svg" alt="" width="28" height="28">
    <span class="title">
        {selectedName || label}
    </span>
    <span class="subtitle">
        {loading ? loadingLabel : error || "or click to browse"}
    </span>
</button>

<style>
.dropzone{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;min-height:112px;padding:16px;border:1px dashed var(--md-sys-color-outline);border-radius:var(--md-sys-shape-corner-md,12px);color:var(--md-sys-color-on-surface);background:var(--md-sys-color-surface-container-high);cursor:pointer;} .dropzone:focus-visible,.dropzone.dragging{outline:2px solid var(--md-sys-color-primary);} .icon{width:24px;height:24px;} .title{font:var(--md-sys-typescale-title-sm);overflow-wrap:anywhere;} .subtitle{font:var(--md-sys-typescale-body-sm);color:var(--md-sys-color-on-surface-variant);} .error .subtitle{color:var(--md-sys-color-error);}
</style>
