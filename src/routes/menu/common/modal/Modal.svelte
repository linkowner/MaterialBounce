<script lang="ts">

    import {createEventDispatcher} from "svelte";
    import {portal} from "../../../../integration/util";
    import {escapeLayer} from "../../../../integration/escape";

    export let title: string;
    export let visible: boolean;

    const dispatch = createEventDispatcher();

    function handleClick() {
        dispatch("close");
        visible = false;
    }

    const layer = escapeLayer(handleClick);
    $: layer.setOpen(visible);

import "@material/web/dialog/dialog.js";
    import "@material/web/iconbutton/icon-button.js";
</script>
{#if visible}
    <md-dialog open aria-label={title} on:cancel|preventDefault={() => { if (visible) handleClick(); }}>
        <div slot="headline" class="heading"><span>{title}</span><!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-icon-button aria-label="Close" title="Close" on:click={handleClick}><img src="img/menu/icon-close.svg" alt=""/></md-icon-button></div>
        <div slot="content" class="content"><slot/></div>
    </md-dialog>
{/if}
<style>
md-dialog {width:min(560px,calc(100vw - 32px)); max-width:calc(100vw - 32px);max-height:calc(100dvh - 24px);}
.heading{display:flex;align-items:center;justify-content:space-between;gap:8px;} img{width:24px;height:24px;}
.content{display:flex;flex-direction:column;gap:16px;min-width:0;}
</style>
