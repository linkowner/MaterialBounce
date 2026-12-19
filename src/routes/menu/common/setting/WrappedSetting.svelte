<script lang="ts">
    import {materialFade} from "../materialFade";
    import type {BooleanSetting as TBooleanSetting, ModuleSetting,} from "../../../../integration/types";

    import SwitchSetting from "./SwitchSetting.svelte";
    import GenericSetting from "../../../clickgui/setting/common/GenericSetting.svelte";
    import {convertToSpacedString} from "../../../../theme/theme_config";
    import {escapeLayer} from "../../../../integration/escape";

    interface Props {
        value: NesterSetting,
        path: string
    }

    interface NesterSetting {
        name: string;
        valueType: string;
        value: ModuleSetting[];
    }

    const {value = $bindable(), path}: Props = $props();

    const enabledSetting = value.value[0] as TBooleanSetting;

    let expanded = $state(false);
    let wrappedSettingElement: HTMLElement;
    let headerElement: HTMLElement;

    function handleWrapperClick(e: MouseEvent) {
        if (!expanded) {
            expanded = true;
        } else {
            expanded = !headerElement.contains(e.target as Node);
        }
    }

    function handleWindowClick(e: MouseEvent) {
        if (!wrappedSettingElement) return;

        const node = e.target as HTMLElement;

        if (!wrappedSettingElement.contains(node)
            && !node.classList.contains("option")) { // Don't close when a select option is pressed
            expanded = false;
        }
    }

    const layer = escapeLayer(() => expanded = false);
    $effect(() => layer.setOpen(expanded));
</script>

<svelte:window on:click={handleWindowClick}/>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="wrapped-setting" class:expanded class:has-nested-settings={value.value.length > 0}
     onclick={handleWrapperClick} bind:this={wrappedSettingElement}>
    <div class="header" bind:this={headerElement}>
        {#if value.valueType === "TOGGLEABLE"}
            <SwitchSetting title={convertToSpacedString(value.name)} bind:value={enabledSetting.value}/>
        {:else if value.valueType === "CONFIGURABLE"}
            <span class="configurable-title">{convertToSpacedString(value.name)}</span>
        {:else }
            Unsupported value type {value.valueType}
        {/if}
        {#if value.value.length > 0}
            <img src="img/menu/icon-select-arrow.svg" alt="expand">
        {/if}
    </div>

    {#if expanded && value.value.length > 0}
        <div class="nested-settings" transition:materialFade|global>
            {#each value.value as setting, i (setting.name)}
                <GenericSetting {path} bind:setting={value.value[i]} on:change/>
            {/each}
        </div>
    {/if}
</div>

<style>
.wrapped-setting{position:relative;color:var(--md-sys-color-on-surface);} .header{display:flex;align-items:center;min-height:40px;gap:8px;padding-inline:12px;border-radius:var(--md-sys-shape-corner-sm,8px);} .has-nested-settings .header{cursor:pointer;background:var(--md-sys-color-surface-container-high);} .header img{width:16px;} .configurable-title{font:var(--md-sys-typescale-label-lg);} .nested-settings{position:absolute;z-index:5;min-width:max(100%,200px);max-height:40vh;overflow:auto;box-shadow:var(--md-sys-elevation-shadow-2);border-radius:var(--md-sys-shape-corner-xs,4px);padding:8px;background:var(--md-sys-color-surface-container);}
</style>

