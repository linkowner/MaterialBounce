<script lang="ts">
    import MenuSymbol from "../MenuSymbol.svelte";
    export let icon: string;
    export let title: string;
    export let type = "text";
    export let value = "";
    export let maxLength: number | null = null;
    export let pattern: string | null = null;

import "@material/web/textfield/outlined-text-field.js";
</script>
<div class="field"><md-outlined-text-field {type} label={title} value={value} maxlength={maxLength ?? undefined} pattern={pattern ?? undefined} autocomplete="off" spellcheck="false" on:input={(event: Event) => value=(event.currentTarget as HTMLElement & {value:string}).value}>
    <span slot="leading-icon"><MenuSymbol {icon}/></span>
</md-outlined-text-field><slot/></div>
<style>.field{display:flex;align-items:center;gap:8px;min-width:0;} md-outlined-text-field{flex:1;min-width:0;} span{display:flex;font-size:24px;}</style>
