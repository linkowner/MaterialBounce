<script lang="ts">
    import MenuSymbol from "../MenuSymbol.svelte";
    import ToolTip from "../ToolTip.svelte";
    import {createEventDispatcher} from "svelte";

    export let title: string;
    export let icon: string;

    const dispatch = createEventDispatcher();

import "@material/web/iconbutton/icon-button.js";
</script>
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-icon-button aria-label={title} title={title} on:click={() => dispatch("click")}><span><MenuSymbol {icon}/></span></md-icon-button>
<style>span{display:inline-flex;align-items:center;justify-content:center;font-size:24px;}</style>
