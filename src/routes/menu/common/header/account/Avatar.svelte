<script lang="ts">
    import RippleLoader from "../../RippleLoader.svelte";

    export let url: string;

    let previewImageLoaded = false;
</script>

<div class="avatar-wrapper">
    {#if !previewImageLoaded}
        <div class="loader">
            <RippleLoader />
        </div>
    {/if}

    <img class="avatar" on:load={() => previewImageLoaded = true} src={url} alt="avatar">
</div>

<style>
.avatar-wrapper{grid-area:a;position:relative;width:32px;height:32px;} .avatar{width:100%;height:100%;border-radius:50%;} .loader{position:absolute;inset:0;display:grid;place-items:center;}
</style>