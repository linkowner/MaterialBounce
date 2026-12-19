<script lang="ts">
    import {onMount} from "svelte";
    import type {ConfigurableSetting} from "../../integration/types";
    import {getGlobalSettings, setGlobalSettings} from "../../integration/rest";
    import GenericSetting from "./setting/common/GenericSetting.svelte";

    let globalSettings = $state<ConfigurableSetting | null>(null);

    async function fetchGlobalSettings() {
        globalSettings = await getGlobalSettings();
    }

    async function updateGlobalSettings() {
        if (!globalSettings) return;

        await setGlobalSettings($state.snapshot(globalSettings));
        await fetchGlobalSettings();
    }

    onMount(() => {
        fetchGlobalSettings();
    });
</script>

{#if globalSettings}
    <div class="settings">
        {#each globalSettings.value as _, i (globalSettings.value[i].name)}
            <GenericSetting
                    path="clickgui.settings"
                    bind:setting={globalSettings.value[i]}
                    on:change={updateGlobalSettings}
            />
        {/each}
    </div>
{/if}

<style lang="scss">
  .settings {
    background-color:var(--md-sys-color-surface-container);
    border-radius:var(--md-sys-shape-corner-lg);
    max-width:760px;
    margin-inline:auto;
    padding:var(--md-sys-space-150) var(--md-sys-space-200);
    font:var(--md-sys-typescale-body-lg);
  }
</style>
