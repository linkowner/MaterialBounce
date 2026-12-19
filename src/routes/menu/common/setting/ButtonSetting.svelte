<script lang="ts">
    import {createEventDispatcher} from "svelte";
    import CircleLoader from "../CircleLoader.svelte";

    export let title: string;
    export let disabled = false;
    export let secondary = false;
    export let inset = false;
    export let listenForEnter = false;
    export let loading = false;

    const dispatch = createEventDispatcher();

    function handleKeyDown(e: KeyboardEvent) {
        if (!listenForEnter) {
            return;
        }
        if (e.key === "Enter") {
            dispatch("click");
        }
    }

import "@material/web/button/filled-button.js";
    import "@material/web/button/filled-tonal-button.js";
</script>
<svelte:window on:keydown={handleKeyDown}/>
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<svelte:element this={secondary ? "md-filled-tonal-button" : "md-filled-button"} class:inset type="button" on:click={() => dispatch("click")} {disabled}>
    {#if loading}<span slot="icon"><CircleLoader/></span>{/if}{title}
</svelte:element>
<style>.inset{margin-inline:16px;}span{display:flex;align-items:center;}</style>
