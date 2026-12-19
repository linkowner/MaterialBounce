<script lang="ts">
    import Header from "./header/Header.svelte";

</script>

<div class="menu">
    <div>
        <Header/>
    </div>

    <div class="menu-wrapper">
        <slot/>
    </div>
</div>

<style>
.menu {position:fixed;inset:0; display:flex;flex-direction:column;gap:16px; padding:clamp(8px,2.2vw,32px); background:color-mix(in srgb,var(--md-sys-color-surface) 85%,transparent); color:var(--md-sys-color-on-surface); overflow:hidden;} .menu-wrapper{display:flex;flex-direction:column;flex:1;min-height:0;width:100%;max-width:1280px;align-self:center;}
@media(max-height:550px){.menu{padding:8px;gap:4px;}}
</style>
