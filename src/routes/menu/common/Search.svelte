<script lang="ts">
    import {createEventDispatcher} from "svelte";
    import {escapeLayer} from "../../../integration/escape";

    let value = "";

    const dispatch = createEventDispatcher<{
        search: { query: string }
    }>();

    const layer = escapeLayer(() => {
        value = "";
        dispatch("search", {query: value});
    });
    $: layer.setOpen(value !== "");
</script>

<input class="search" aria-label="Search" type="text" placeholder="Search..." bind:value={value}
       on:input={() => dispatch("search", {query: value})} spellcheck="false">

<style>
.search{min-width:110px;width:160px;flex:1; height:48px;border:none;border-radius:var(--md-sys-shape-corner-full,9999px);background:var(--md-sys-color-surface-container-high) url("/img/menu/icon-search.svg") no-repeat 16px center / 20px; color:var(--md-sys-color-on-surface); font:var(--md-sys-typescale-body-lg); padding:0 16px 0 48px; } .search::placeholder{color:var(--md-sys-color-on-surface-variant);} .search:focus-visible {outline:2px solid var(--md-sys-color-primary);outline-offset:-2px;}
</style>