<script lang="ts">
    import {listen} from "../../../../integration/ws";
    import type {KeyEvent} from "../../../../integration/events";
    import type {MinecraftKeybind} from "../../../../integration/types";

    export let gridArea: string;
    export let key: MinecraftKeybind | undefined;

    export let editorSample = false;
    let active = editorSample && gridArea === "a";

    if (!editorSample) listen("key", (e: KeyEvent) => {
        if (e.key !== key?.key.translationKey) {
            return;
        }

        active = e.action === 1 || e.action === -1;
    });
</script>

<div class="key" style="grid-area: {gridArea};" class:active>
    {key?.key.localized ?? "???"}
</div>

<style lang="scss">

  .key {
    height: 50px;
    background-color: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--md-sys-shape-corner-md);
    font: var(--md-sys-typescale-label-lg);
    transition: background-color var(--md-sys-motion-duration-short1) var(--md-sys-motion-easing-standard), color var(--md-sys-motion-duration-short1) var(--md-sys-motion-easing-standard);
    position: relative;
    text-align: center;

    &.active {
      color: var(--md-sys-color-on-secondary-container);
      background-color: var(--md-sys-color-secondary-container);
    }
  }
</style>
