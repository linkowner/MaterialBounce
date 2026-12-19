<script lang="ts">
    import {afterUpdate} from "svelte";
    import {setModuleEnabled} from "../../../../integration/rest";
    import {convertToSpacedString, spaceSeperatedNames} from "../../../../theme/theme_config";

    export let name: string;
    export let enabled: boolean;
    export let selected: boolean;

    let moduleElement: HTMLElement;

    afterUpdate(() => {
        if (moduleElement && selected) {
            moduleElement.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
            });
        }
    });

    async function handleKeyDown(e: KeyboardEvent) {
        if (selected && e.key === "Enter") {
            await setModuleEnabled(name, !enabled);
        }
    }
</script>

<svelte:window on:keydown={handleKeyDown} />

<div class="module" class:enabled class:selected bind:this={moduleElement}>
    <div class="name">{$spaceSeperatedNames ? convertToSpacedString(name) : name}</div>
</div>

<style lang="scss">
  .module {
    color:var(--md-sys-color-on-surface-variant);
    font:var(--md-sys-typescale-body-md);
    padding:var(--md-sys-space-50, 4px) var(--md-sys-space-100, 8px);
    border-radius:var(--md-sys-shape-corner-full);
    transition:background-color var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard),
               color var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
  }
  .module.enabled { color:var(--md-sys-color-primary); }
  .module.selected { background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container); }
  .module.selected.enabled .name { font-weight:700; }
</style>
