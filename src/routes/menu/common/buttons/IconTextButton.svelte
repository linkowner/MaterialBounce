<script lang="ts">
    import MenuSymbol from "../MenuSymbol.svelte";
    import {createEventDispatcher} from "svelte";

    export let title: string;
    export let icon: string;
    export let disabled = false;

    const dispatch = createEventDispatcher();

import "@material/web/button/filled-tonal-button.js";
</script>
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-filled-tonal-button {disabled} on:click={() => dispatch("click")}><span slot="icon"><MenuSymbol {icon}/></span>{title}</md-filled-tonal-button>
<style>span{display:inline-flex;align-items:center;justify-content:center;font-size:18px;}</style>
