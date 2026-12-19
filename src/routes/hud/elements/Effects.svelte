<script lang="ts">
    import {listen} from "../../../integration/ws";
    import type {ClientPlayerDataEvent, ClientPlayerEffectEvent} from "../../../integration/events";
    import type {StatusEffect} from "../../../integration/types";
    import {effectTextureUrl} from "../../../integration/rest";

    export let editorSample = false;
    type EffectView = Pick<StatusEffect, "effect" | "localizedName" | "duration" | "amplifier">;
    let effects: EffectView[] = editorSample ? [
        {effect: "speed", localizedName: "Speed", duration: 580, amplifier: 1},
        {effect: "night_vision", localizedName: "Night Vision", duration: 1440, amplifier: 0}
    ] : [];

    if (!editorSample) listen("clientPlayerData", (event: ClientPlayerDataEvent) => {
        effects = event.playerData.effects;
    });

    if (!editorSample) listen("clientPlayerEffect", (event: ClientPlayerEffectEvent) => {
        effects = event.effects;
    });

    function formatTime(duration: number): string {
        if (duration === -1) {
            return "*:*";
        }

        const totalSeconds = Math.floor(duration / 20);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    }

    function formatAmplifier(n: number): string {
        return (n + 1).toString();
    }
</script>

{#if effects.length > 0}
    <div class="effects">
        {#each effects as e}
            <div class="effect">
                {#if editorSample}
                    <span class="effect-icon example-icon" aria-hidden="true"></span>
                {:else}
                    <img class="effect-icon" src={effectTextureUrl(e.effect)} alt={e.localizedName}/>
                {/if}
                <span class="name">{e.localizedName}  <span
                        class="amplifier">{formatAmplifier(e.amplifier)}</span></span>
                <span class="duration">{formatTime(e.duration)}</span>
            </div>
        {/each}
    </div>
{/if}

<style lang="scss">

  .effects {
    display: flex;
    flex-direction: column;
    gap: 4px;
    background-color: var(--md-sys-color-surface-container-highest);
    border-radius: var(--md-sys-shape-corner-md);
    padding: 4px 6px;
  }

  .example-icon { border-radius:50%; background:var(--md-sys-color-tertiary); }

  .effect {
    display: flex;
    align-items: center;
    gap: 8px;
    font: var(--md-sys-typescale-body-md);

    .effect-icon {
      width: 16px;
      height: 16px;
      image-rendering: pixelated;
      image-rendering: -moz-crisp-edges;
      image-rendering: crisp-edges;
    }

    .name {
      color: var(--md-sys-color-on-surface);
    }

    .amplifier {
      color: var(--md-sys-color-primary);
    }

    .duration {
      margin-left: auto;
      font-variant-numeric: tabular-nums;
      color: var(--md-sys-color-on-surface-variant);
      font: var(--md-sys-typescale-label-md);
    }
  }
</style>
