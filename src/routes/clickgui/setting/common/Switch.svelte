<script lang="ts">
    import type {MdSwitch} from "@material/web/switch/switch.js";
    import "@material/web/switch/switch.js";
    import {createEventDispatcher} from "svelte";

    export let value: boolean;
    export let name: string;

    const dispatch = createEventDispatcher();
</script>

<!-- svelte-ignore a11y_label_has_associated_control (md-switch is a form-associated custom element) -->
<label class="switch-container">
    <md-switch selected={value} aria-label={name} on:change={(event: Event) => {
        value = (event.currentTarget as MdSwitch).selected;
        dispatch("change");
    }}></md-switch>
    <span class="name">{name}</span>
</label>
<style>
  .switch-container { display:flex; align-items:center; gap:12px; min-height:48px; cursor:pointer; min-width:0; }
  md-switch { flex:none; }
  .name { font:var(--md-sys-typescale-body-lg); overflow-wrap:anywhere;color:var(--md-sys-color-on-surface); }
</style>
