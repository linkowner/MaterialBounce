<script lang="ts">
    import {listen} from "../../../integration/ws";
    import {materialFade} from "../materialMotion";
    import {itemTextureUrl} from "../../../integration/rest";
    import type {HudBlockCounterSettings} from "../components";

    export let editorSample = false;
    export let settings: { [name: string]: any };

    let cSettings: HudBlockCounterSettings;

    $: cSettings = settings as HudBlockCounterSettings;

    let nextBlock: string | undefined = undefined;
    let count: number | undefined = editorSample ? 64 : undefined;

    if (!editorSample) listen("blockCountChange", (data) => {
        nextBlock = data.nextBlock;
        count = data.count;
    });

    const FLEX_DIRECTION = {
        None: "row",
        Left: "row",
        Right: "row-reverse",
        Top: "column",
        Bottom: "column-reverse",
    };
</script>

{#if count !== undefined}
    <div class="counter" class:empty={count <= 0} style="flex-direction: {FLEX_DIRECTION[cSettings.iconPosition] ?? "row"}" transition:materialFade>
        {#if editorSample && cSettings.iconPosition !== "None"}
            <span class="icon sample-icon" aria-hidden="true"></span>
        {:else if nextBlock && cSettings.iconPosition !== "None"}
            <img class="icon" src={itemTextureUrl(nextBlock)} alt={nextBlock}/>
        {/if}
        {count}
    </div>
{/if}

<style lang="scss">

  .counter {
    background-color: var(--md-sys-color-secondary-container);
    border-radius: var(--md-sys-shape-corner-full);
    white-space: nowrap;
    padding: 5px 8px;
    font: var(--md-sys-typescale-label-lg); color: var(--md-sys-color-on-secondary-container); font-variant-numeric: tabular-nums;
    text-align: center;
    width: fit-content;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    transform: translate(-100%);
  }

  .sample-icon { background:var(--md-sys-color-secondary); border-radius:var(--md-sys-shape-corner-xs); box-shadow:inset 4px 4px var(--md-sys-color-secondary-container); }

  .icon {
    width: 24px;
    height: 24px;
  }
.counter.empty { background:var(--md-sys-color-error-container); color:var(--md-sys-color-on-error-container); } .icon { image-rendering:pixelated; }
</style>
