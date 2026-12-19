<script lang="ts">
    import {onMount} from "svelte";
    import {getComponentSettings, setComponentSettings} from "../../../../integration/rest";
    import type {BooleanSetting, ConfigurableSetting, ModuleSetting} from "../../../../integration/types";
    import GenericSetting from "../../setting/common/GenericSetting.svelte";

    export let name: string;
    export let id: string;
    export let description: string;
    export let active = true;
    export let onremoved: () => void;

    let configurable: ConfigurableSetting | undefined;
    let entries: ModuleSetting[] = [];
    let enabledSetting: BooleanSetting | undefined;
    let error = "";
    let removing = false;
    let observable = true;
    let queue = Promise.resolve();
    $: settingPath = "hud.components." + name + "." + id;

    onMount(() => {
        void loadSettings();
        return () => { observable = false; };
    });

    async function loadSettings() {
        try {
            const loaded = await getComponentSettings(id);
            if (!Array.isArray(loaded.value)) throw Error("Unexpected widget settings response");
            if (!observable) return;
            configurable = loaded;
            enabledSetting = loaded.value.find(setting => setting.name === "Enabled" && setting.valueType === "BOOLEAN") as BooleanSetting | undefined;
            entries = loaded.value.filter(setting => !["Enabled", "Alignment", "ZIndex"].includes(setting.name));
        } catch {
            if (observable) error = "Could not load settings.";
        }
    }

    function save() {
        if (!configurable) return Promise.resolve(false);
        // Keep alignment and z-order on their separate client endpoints, as the preview owns those.
        const payload = JSON.parse(JSON.stringify({
            ...configurable,
            value: [...(enabledSetting ? [enabledSetting] : []), ...entries]
        })) as ConfigurableSetting;
        const effectiveId = id;
        const writing = queue.then(() => setComponentSettings(effectiveId, payload));
        queue = writing.catch(() => {});
        return writing.then(() => true).catch(() => {
            if (observable) error = "Could not save settings.";
            return false;
        });
    }

    async function remove() {
        if (!enabledSetting || removing) return;
        removing = true;
        enabledSetting.value = false;
        const saved = await save();
        if (saved && observable) onremoved();
        if (!saved) enabledSetting.value = true;
        removing = false;
    }
</script>

<div class="widget-settings">
    {#if description}<p class="description">{description}</p>{/if}
    {#if error}
        <p class="status" role="status">{error}</p>
    {/if}
    {#if configurable}
        {#each entries as entry, index (entry.name)}
            <GenericSetting path={settingPath} bind:setting={entries[index]} on:change={() => void save()}/>
        {:else}
            <p class="description">No additional settings.</p>
        {/each}
        {#if enabledSetting && active}
            <div class="actions"><button type="button" disabled={removing} on:click={remove}>Remove widget</button></div>
        {/if}
    {:else if !error}
        <p class="description" role="status">Loading settings…</p>
    {/if}
</div>

<style>
    .widget-settings { padding: 4px 16px 12px; }
    .description { color: var(--md-sys-color-on-surface-variant); font: var(--md-sys-typescale-body-md); margin-bottom: 8px; }
    .status { color: var(--md-sys-color-error); font: var(--md-sys-typescale-body-md); margin-bottom: 8px; }
    .actions { display: flex; padding-top: 12px; }
    button {
        min-height: 40px;
        padding: 0 16px;
        border: 0;
        border-radius: var(--md-sys-shape-corner-full);
        color: var(--md-sys-color-error);
        background: transparent;
        font: var(--md-sys-typescale-label-lg);
        cursor: pointer;
    }
    button:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
    button:focus-visible { outline: 2px solid var(--md-sys-color-error); }
    button:disabled { opacity: var(--md-sys-state-disabled-state-layer-opacity); }
</style>
