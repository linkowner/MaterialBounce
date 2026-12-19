<script lang="ts">
    import {listen} from "../../../integration/ws";
    import type {PlayerData, Scoreboard, TextComponent as TTextComponent} from "../../../integration/types";
    import TextComponent from "../../menu/common/TextComponent.svelte";
    import type {ClientPlayerDataEvent} from "../../../integration/events";
    import {createGlobalRegex, replaceTextComponent} from "../../../util/regex_replace";
    import type {HudScoreboardSettings} from "../components";

    export let editorSample = false;
    export let settings: { [name: string]: any };

    let cSettings: HudScoreboardSettings;

    $: cSettings = settings as HudScoreboardSettings;

    let scoreboard: Scoreboard | null = editorSample ? {
        header: {text:"Scoreboard", color:"white"},
        entries: ["Player", "Builder", "Explorer"].map((name, i) => ({
            name: {text:name, color:"white"}, score: {text:String(24 - i * 6), color:"white"}
        }))
    } : null;
    let replaceRegex: RegExp | null = null;
    let processedScoreboard: Scoreboard | null = null;

    $: replaceRegex = createGlobalRegex(cSettings?.replaceRegex);
    $: processedScoreboard = processScoreboard(scoreboard, replaceRegex, cSettings?.replaceWith ?? "");

    function processScoreboard(scoreboard: Scoreboard | null, regex: RegExp | null, replacement: string): Scoreboard | null {
        if (!scoreboard || !regex) {
            return scoreboard;
        }

        return {
            header: replaceTextComponent(scoreboard.header, regex, replacement) as TTextComponent,
            entries: scoreboard.entries.map(({name, score}) => ({
                name: replaceTextComponent(name, regex, replacement) as TTextComponent,
                score: replaceTextComponent(score, regex, replacement) as TTextComponent
            }))
        };
    }

    if (!editorSample) listen("clientPlayerData", (e: ClientPlayerDataEvent) => {
        const playerData: PlayerData = e.playerData;
        scoreboard = playerData.scoreboard;
    });
</script>

{#if processedScoreboard}
    <div class="scoreboard">
        {#if processedScoreboard.header && cSettings.show.includes('Header')}
            <div class="header">
                <TextComponent fontSize={14} allowPreformatting={true} textComponent={processedScoreboard.header}/>
            </div>
        {/if}
        <div class="entries">
            {#each processedScoreboard.entries as {name, score}}
                <div class="row">
                    {#if cSettings.show.includes('Name')}
                        <TextComponent fontSize={14} allowPreformatting={true} textComponent={name}/>
                    {/if}
                    {#if cSettings.show.includes('Score')}
                        <TextComponent fontSize={14} allowPreformatting={true} textComponent={score}/>
                    {/if}
                </div>
            {/each}
        </div>
    </div>
{/if}

<style lang="scss">

  .scoreboard {
    width: max-content;
    border-radius: var(--md-sys-shape-corner-md);
    overflow: hidden;
    font: var(--md-sys-typescale-body-md); font-variant-numeric: tabular-nums;
  }

  .entries {
    background-color: var(--md-sys-color-surface-container-highest);
    padding: var(--md-sys-space-100, 8px);
  }

  .row {
    display: flex;
    column-gap: var(--md-sys-space-200, 16px);
    justify-content: space-between;
    min-height: 14px; // Text component height
  }

  .header {
    text-align: center;
    background-color: var(--md-sys-color-surface-container-high);
    padding: 7px 10px;
  }
</style>
