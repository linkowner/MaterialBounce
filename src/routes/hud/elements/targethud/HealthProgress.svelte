<script lang="ts">
    export let maxHealth: number;
    export let health: number;

    $: width = maxHealth > 0 ? Math.max(0, Math.min(100, Math.ceil(health / maxHealth * 100))) : 0;
</script>

<div class="health-progress" role="meter" aria-label="Health" aria-valuemin={0} aria-valuemax={100} aria-valuenow={width}>
    <div class="thumb" style="width: {width}%;"></div>
</div>

<style lang="scss">
  .health-progress {
    position: relative;
    margin: 0 var(--md-sys-space-150, 12px) var(--md-sys-space-100, 8px);
    height: 4px;
    background-color: var(--md-sys-color-secondary-container);
    border-radius: var(--md-sys-shape-corner-full);
    overflow: hidden;
  }
  .thumb {
    height: 4px;
    background-color: var(--md-sys-color-error);
    border-radius: var(--md-sys-shape-corner-full);
    transition: width var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
  }
</style>
