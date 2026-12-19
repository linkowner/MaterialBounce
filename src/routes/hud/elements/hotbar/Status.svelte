<script lang="ts">
    export let max: number;
    export let value: number;
    export let color: string;
    export let alignRight: boolean;
    export let label: string | null = null;
    export let icon: string | null = null;
</script>

<div class="progress" class:align-right={alignRight}>
    {#if label}
        <div class="label">{label}</div>
    {/if}
    {#if icon}
        <img class="icon" src="img/hud/hotbar/icon-{icon}.svg" alt={icon}>
    {/if}
    <div
            class:align-right={alignRight}
            class="progress-bar"
            style="width: {Math.floor(
            (value / max) * 100,
        )}%; background-color: {color};"
    ></div>
</div>

<style lang="scss">

  .label {
    color: var(--md-sys-color-on-surface);
    position: absolute;
    font: var(--md-sys-typescale-label-md);
    font-variant-numeric: tabular-nums;
    background: var(--md-sys-color-surface-container-highest);
    border-radius: var(--md-sys-shape-corner-full);
    padding-inline: var(--md-sys-space-50, 4px);
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
  }

  .icon {
    position: absolute;
    left: 5px;
    padding: var(--md-sys-space-25, 2px);
    width: 18px;
    height: 18px;
    object-fit: contain;
    background: var(--md-sys-color-surface-container-highest);
    border-radius: var(--md-sys-shape-corner-full);
    top: 50%;
    transform: translateY(-50%);
  }

  .progress {
    position: relative;
    border-radius: var(--md-sys-shape-corner-full);
    background-color: var(--md-sys-color-secondary-container);

    &.align-right {
      .label {
        left: 5px;
        right: unset;
      }

      .icon {
        right: 5px;
        left: unset;
      }
    }
  }

  .progress-bar {
    border-radius: var(--md-sys-shape-corner-full);
    height: 20px;
    transition: width var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);

    &.align-right {
      margin-left: auto;
    }
  }
</style>
