<script lang="ts">
    import {onMount, untrack} from "svelte";
    import {getModules} from "../../../integration/rest";
    import {listen} from "../../../integration/ws";
    import {convertToSpacedString, spaceSeperatedNames} from "../../../theme/theme_config";
    import type {Module} from "../../../integration/types";
    import {UNKNOWN_KEY} from "../../../util/utils";
    import BindDisplay from "../../clickgui/setting/bind/BindDisplay.svelte";

    const {editorSample = false} = $props<{editorSample?: boolean}>();
    let modules: Pick<Module, "name" | "keyBind" | "enabled">[] = $state(untrack(() => editorSample) ? [
        {name:"Zoom", enabled:true, keyBind:{boundKey:"C", modifiers:[], action:"Toggle"}},
        {name:"FreeLook", enabled:false, keyBind:{boundKey:"V", modifiers:[], action:"Toggle"}}
    ] : []);

    async function updateModulesWithBinds() {
        modules = (await getModules()).filter(m => m.keyBind.boundKey !== UNKNOWN_KEY);
    }

    if (!untrack(() => editorSample)) {
        listen("moduleToggle", updateModulesWithBinds);
        listen("valueChanged", async (e) => {
            if (e.value.name === "Bind") {
                await updateModulesWithBinds();
            }
        });
        onMount(updateModulesWithBinds);
    }
</script>

<div class="keybinds">
    <div class="header">
        <span class="title">Binds</span>
        <img class="icon" src="img/hud/keybinds/icon-keybinds.svg" alt="keybinds">
    </div>
    <div class="entries">
        {#each modules as m (m.name)}
            <div class="row" class:enabled={m.enabled}>
                <span class="module-name">{$spaceSeperatedNames ? convertToSpacedString(m.name) : m.name}</span>
                <span class="key-bind" class:muted={!m.enabled}>
                    [<BindDisplay literal={editorSample} boundKey={m.keyBind.boundKey} modifiers={m.keyBind.modifiers}/>]
                </span>
            </div>
        {:else}
            <div class="no-binds">No key bindings</div>
        {/each}
    </div>
</div>

<style lang="scss">

  .keybinds {
    width: max-content;
    border-radius: var(--md-sys-shape-corner-md);
    overflow: hidden;
    font-size: 14px;
    min-width: 150px;
    max-width: 200px;
  }

  .header {
    background-color: var(--md-sys-color-surface-container-high);
    padding: 7px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      color: var(--md-sys-color-on-surface);
      font-weight: 600;
    }

    .icon {
      width: 16px;
      height: 16px;
    }
  }

  .entries {
    background-color: var(--md-sys-color-surface-container-highest);
    padding: 6px 10px;
    color: var(--md-sys-color-on-surface);

    .no-binds {
      font-style: italic;
      margin-bottom: 5px;
    }
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
    gap: 12px;
    min-width: 0;

    &:last-child {
      margin-bottom: 0;
    }

    &.enabled {
      .module-name {
        color: var(--md-sys-color-primary);
        font-weight: 500;
      }
    }

    .module-name {
      color: var(--md-sys-color-on-surface);
      font-size: 14px;
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .key-bind {
      display: inline-flex;
      align-items: center;
      font: var(--md-sys-typescale-label-md); padding-inline: var(--md-sys-space-50, 4px); background: var(--md-sys-color-secondary-container); border-radius: var(--md-sys-shape-corner-full);
      color: var(--md-sys-color-on-secondary-container);
      font-weight: 600;
      flex-shrink: 0;
      min-width: max-content;

      &.muted {
        background: var(--md-sys-color-surface-container-high);
        color: var(--md-sys-color-on-surface-variant);
        font-weight: 500;
      }
    }
  }
</style>
