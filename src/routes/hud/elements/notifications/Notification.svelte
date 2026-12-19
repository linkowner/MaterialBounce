<script lang="ts">
    export let title: string;
    export let message: string;
    export let severity: string;
</script>

<div class="notification" role="status">
    <div class="icon {severity.toString().toLowerCase()}" aria-hidden="true"></div>
    <div class="title">{title}</div>
    <div class="message">{message}</div>
</div>

<style lang="scss">
  .notification {
    display: grid;
    grid-template-areas: "icon title" "icon message";
    grid-template-columns: max-content minmax(0, 1fr);
    column-gap: var(--md-sys-space-150, 12px);
    align-items: center;
    align-content: center;
    background: var(--md-sys-color-inverse-surface);
    color: var(--md-sys-color-inverse-on-surface);
    border-radius: var(--md-sys-shape-corner-xs);
    min-height: 48px;
    width: min(300px, calc(100vw - 32px));
    padding: var(--md-sys-space-100, 8px) var(--md-sys-space-200, 16px);
    margin-bottom: var(--md-sys-space-100, 8px);
    box-shadow: var(--md-sys-elevation-shadow-3);
  }

  .icon {
    width: 24px;
    height: 24px;
    grid-area: icon;
    color: var(--md-sys-color-inverse-on-surface);
    background-color: currentColor;
    mask: url("/img/hud/notification/icon-info.svg") center no-repeat;

    &.success, &.enabled { mask-image: url("/img/hud/notification/icon-success.svg"); }
    &.error, &.disabled { mask-image: url("/img/hud/notification/icon-error.svg"); }
  }

  .title { grid-area: title; font: var(--md-sys-typescale-label-lg); overflow-wrap: anywhere; }
  .message { grid-area: message; font: var(--md-sys-typescale-body-md); overflow-wrap: anywhere; }
</style>
