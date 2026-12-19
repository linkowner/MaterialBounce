<script lang="ts">
    import type {ConfigurableSetting, Module} from "../../integration/types";
    import {getModuleSettings, setModuleSettings} from "../../integration/rest";
    import {englishModuleDescription} from "../../theme/english";
    import {convertToSpacedString, spaceSeperatedNames} from "../../theme/theme_config";
    import {onMount} from "svelte";
    import GenericSetting from "./setting/common/GenericSetting.svelte";

    let {module}: {module: Module} = $props();
    let configurable = $state<ConfigurableSetting>();
    let alive = false;
    let write = 0;
    const path = $derived(`clickgui.${module.name}`);
    const format = (name: string) => $spaceSeperatedNames ? convertToSpacedString(name) : name;
    const summary = $derived(englishModuleDescription(module.name, module.description)
        + (module.aliases.length ? ` (aka ${module.aliases.map(format).join(", ")})` : ""));

    async function readSettings(expectedWrite: number) {
        try {
            const response = await getModuleSettings(module.name);
            if (alive && write === expectedWrite && Array.isArray(response?.value)) configurable = response;
        } catch { /* Leave the module header available if a settings tree is unavailable. */ }
    }

    async function updateSettings() {
        if (!configurable) return;
        const revision = ++write;
        try {
            await setModuleSettings(module.name, $state.snapshot(configurable));
            if (alive && write === revision) await readSettings(revision);
        } catch {
            if (alive && write === revision) await readSettings(revision);
        }
    }

    onMount(() => {
        alive = true;
        void readSettings(write);
        return () => { alive = false; };
    });
</script>

<header class="module-details">
    <h3>{format(module.name)}</h3>
    {#if summary}<p>{summary}</p>{/if}
</header>

{#if configurable?.value.length}
    <div class="settings">
        {#each configurable.value as option, index (option.name)}
            <GenericSetting {path} bind:setting={configurable.value[index]} on:change={updateSettings}/>
        {/each}
    </div>
{/if}

<style>
    .module-details { margin-bottom:var(--md-sys-space-200); }
    .module-details h3 {
        font:var(--md-sys-typescale-title-lg); color:var(--md-sys-color-on-surface); overflow-wrap:anywhere;
    }
    .module-details p {
        font:var(--md-sys-typescale-body-md); color:var(--md-sys-color-on-surface-variant);
        margin-top:var(--md-sys-space-50); overflow-wrap:anywhere;
    }
    .settings {
        font:var(--md-sys-typescale-body-lg);
        padding:var(--md-sys-space-150) var(--md-sys-space-200);
        background:var(--md-sys-color-surface-container); border-radius:var(--md-sys-shape-corner-lg);
    }
    .settings :global(.setting) { min-width:0; overflow-wrap:anywhere; }
</style>
