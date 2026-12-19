<script lang="ts">
    import type {Component} from "svelte";
    import type {MdTabs} from "@material/web/tabs/tabs.js";
    import "@material/web/tabs/tabs.js";
    import "@material/web/tabs/primary-tab.js";
    import {scaleFactor} from "../clickgui_store";

    type Tab = {
        title: string;
        content: Component;
    };

    let {tabs, activeTab = $bindable(0)} = $props<{
        tabs: Tab[];
        activeTab?: number;
    }>();

    const Active = $derived(tabs[activeTab]?.content);
</script>

<div class="tabs">
    <md-tabs class="available-tabs" aria-label="ClickGUI" style="--scale: {$scaleFactor / 2}"
             onchange={(e: Event) => activeTab=(e.currentTarget as MdTabs).activeTabIndex}>
        {#each tabs as tab, index (tab.title)}
            <md-primary-tab id={"material-tab-"+index} active={index === activeTab} aria-controls="active-panel">{tab.title}</md-primary-tab>
        {/each}
    </md-tabs>
    <div class="content" id="active-panel" role="tabpanel" aria-labelledby={"material-tab-"+activeTab}>
        {#if Active}{@render Active()}{/if}
    </div>
</div>
<style>
  .available-tabs { position:fixed; z-index:9999999999; left:50%; top:calc(8px * var(--scale));
    transform:translateX(-50%) scale(var(--scale));transform-origin:top;
    border-radius:var(--md-sys-shape-corner-lg,16px);overflow:hidden;
    --md-primary-tab-container-color:var(--md-sys-color-surface-container); }
  md-primary-tab { min-width:112px; }
</style>
