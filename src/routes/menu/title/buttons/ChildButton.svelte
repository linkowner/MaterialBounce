<script lang="ts">
    import {createEventDispatcher} from "svelte";

    import TitleButtonIcon from "./TitleButtonIcon.svelte";

    export let title: string;
    export let icon: string;


    const dispatch = createEventDispatcher();

import "@material/web/button/filled-tonal-button.js";
</script>
<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-filled-tonal-button aria-label="Join Realms server" title="Join Realms server" on:click|stopPropagation={() => dispatch("click")}>
    <span slot="icon"><TitleButtonIcon {icon}/></span>{title}
</md-filled-tonal-button>
<style>span { display:inline-flex; font-size:18px; width:18px; height:18px; }</style>
