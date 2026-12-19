<script lang="ts">
    export let vertical = false;
</script>

<div class="button-container" class:vertical>
    <slot />
</div>

<style>
.button-container {display:flex; flex-wrap:wrap; width:fit-content; max-width:100%; align-items:center; gap:4px; padding:4px 8px; background:var(--md-sys-color-surface-container);border-radius:var(--md-sys-shape-corner-lg,16px);} .button-container.vertical{flex-direction:column; padding:8px 4px; flex-wrap:nowrap;}
</style>
