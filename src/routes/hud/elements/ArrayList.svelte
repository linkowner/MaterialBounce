<script lang="ts">
    import {onMount, tick} from "svelte";
    import type {Module} from "../../../integration/types";
    import {getModules} from "../../../integration/rest";
    import {listen} from "../../../integration/ws";
    import {getTextWidth} from "../../../integration/text_measurement";
    import {flip} from "svelte/animate";
    import {materialFade, materialReorder} from "../materialMotion";
    import {convertToSpacedString, spaceSeperatedNames} from "../../../theme/theme_config";
    import type {HudArrayListSettings} from "../components";

    export let editorSample = false;
    export let settings: { [name: string]: any };

    let cSettings = settings as HudArrayListSettings;

    let enabledModules: Pick<Module, "name" | "tag">[] = [];

    async function updateEnabledModules() {
        const visibleModules = editorSample
            ? [{name: "Notifications", tag: null}, {name: "FreeLook", tag: "Toggle"}, {name: "Zoom", tag: null}]
            : (await getModules()).filter(m => m.enabled && !m.hidden);

        const modulesWithWidths = visibleModules.map(module => {
            const formattedName = $spaceSeperatedNames ? convertToSpacedString(module.name) : module.name;
            const fullName = module.tag == null || !cSettings.showTags
                ? formattedName
                : formattedName + " " + module.tag;

            return {
                ...module,
                width: getTextWidth(fullName, '500 14px "Roboto Flex"')
            };
        });

        modulesWithWidths.sort((a, b) => cSettings.order === "Ascending" ? a.width - b.width : b.width - a.width);

        enabledModules = modulesWithWidths;
        await tick();
    }

    $: if (cSettings !== settings) {
        cSettings = settings as HudArrayListSettings;
        updateEnabledModules();
    }

    if (!editorSample) {
        spaceSeperatedNames.subscribe(updateEnabledModules);
        listen("moduleToggle", updateEnabledModules);
        listen("refreshArrayList", updateEnabledModules);
    }
    onMount(async () => {
        await document.fonts.ready;
        await updateEnabledModules();
    });
</script>

<div class="arraylist">
    {#each enabledModules as {name, tag} (name)}
        <div
                class="module"
                style={cSettings.itemAlignment === "Left" ? "margin-right: auto;" : "margin-left: auto;"}
                animate:flip={materialReorder()}
                transition:materialFade
        >
            {$spaceSeperatedNames ? convertToSpacedString(name) : name}
            {#if tag && cSettings.showTags}
                <span class="tag"> {tag}</span>
            {/if}
        </div>
    {/each}
</div>

<style lang="scss">

  .module {
    background-color: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface);
    font: var(--md-sys-typescale-label-lg);
    border-radius: var(--md-sys-shape-corner-full);
    padding: 5px 8px;
    width: max-content;
  }

  .tag {
    color: var(--md-sys-color-on-surface-variant);
  }
.arraylist { display:flex; flex-direction:column; gap:var(--md-sys-space-25, 2px); }
</style>
