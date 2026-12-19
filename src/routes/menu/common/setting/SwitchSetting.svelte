<script lang="ts">
    import {createEventDispatcher} from "svelte";

    export let value: boolean;
    export let title: string;

    const dispatch = createEventDispatcher();

import "@material/web/switch/switch.js";
</script>
<!-- svelte-ignore a11y_label_has_associated_control (md-switch is a form-associated custom element.) -->
<label class="switch-setting"><md-switch selected={value} aria-label={title} on:change={(event: Event) => { value = (event.currentTarget as HTMLElement & {selected:boolean}).selected; dispatch("change"); }}></md-switch><span>{title}</span></label>
<style>.switch-setting{display:inline-flex; align-items:center; min-height:48px; gap:12px; cursor:pointer; color:var(--md-sys-color-on-surface);font:var(--md-sys-typescale-body-md);}</style>
