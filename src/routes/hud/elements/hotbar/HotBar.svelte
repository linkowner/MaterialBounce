<script lang="ts">
    import Status from "./Status.svelte";
    import {listen} from "../../../../integration/ws";
    import type {PlayerData, TextComponent as TTExtComponent} from "../../../../integration/types";
    import {onMount} from "svelte";
    import {getPlayerData} from "../../../../integration/rest";
    import {materialFade} from "../../materialMotion";
    import TextComponent from "../../../menu/common/TextComponent.svelte";
    import type {ClientPlayerDataEvent, OverlayMessageEvent} from "../../../../integration/events";

    export let editorSample = false;
    type HotbarView = Pick<PlayerData, "health" | "maxHealth" | "armor" | "food" | "air" | "maxAir" | "absorption" | "gameMode" | "experienceLevel" | "experienceProgress" | "offHandStack">;
    let lastSlot = 0;
    let currentSlot = editorSample ? 2 : 0;
    let playerData: HotbarView | null = editorSample ? {
        health: 16, maxHealth: 20, armor: 12, food: 16, air: 300, maxAir: 300, absorption: 0,
        gameMode: "survival", experienceLevel: 12, experienceProgress: .64,
        offHandStack: {identifier:"minecraft:air", count:0, damage:0, maxDamage:0, displayName:""}
    } : null;
    let maxAbsorption = 0;
    let slotsElement: HTMLElement | undefined;

    let showItemStackName = false;
    let showItemStackNameTimeout: number | null = null;
    let itemStackName: TTExtComponent | string | null = null;
    let overlayMessage: OverlayMessageEvent | null = null;
    let overlayMessageTimeout: number | null = null;

    function updatePlayerData(s: PlayerData) {
        playerData = s;
        if (playerData.absorption <= 0) {
            maxAbsorption = 0;
        }
        if (playerData.absorption > maxAbsorption) {
            maxAbsorption = playerData.absorption;
        }
        currentSlot = s.selectedSlot;
        if (currentSlot !== lastSlot) {
            lastSlot = currentSlot;
            if (s.mainHandStack.identifier !== "minecraft:air") {
                itemStackName = s.mainHandStack.displayName;
                if (showItemStackNameTimeout !== null) {
                    clearTimeout(showItemStackNameTimeout);
                }
                showItemStackName = true;
                showItemStackNameTimeout = setTimeout(() => {
                    showItemStackName = false;
                }, 2000);
            }
        }
    }

    if (!editorSample) listen("clientPlayerData", (event: ClientPlayerDataEvent) => {
        updatePlayerData(event.playerData);
    });

    if (!editorSample) listen("overlayMessage", (event: OverlayMessageEvent) => {
        overlayMessage = event;
        if (overlayMessageTimeout !== null) {
            clearTimeout(overlayMessageTimeout);
        }
        overlayMessageTimeout = setTimeout(() => {
            overlayMessage = null;
        }, 3000)
    });

    if (!editorSample) onMount(async () => {
        updatePlayerData(await getPlayerData());
    });
</script>

{#if playerData && playerData.gameMode !== "spectator"}
    <div class="hotbar">
        {#if overlayMessage !== null}
            <div class="overlay-message" out:materialFade
                 style="max-width: {slotsElement?.offsetWidth ?? 0}px">
                <TextComponent fontSize={14} textComponent={overlayMessage.text} allowPreformatting={true} />
            </div>
        {/if}
        {#if showItemStackName && itemStackName !== null}
            <div class="item-name" out:materialFade>
                <TextComponent fontSize={14} textComponent={itemStackName}/>
            </div>
        {/if}
        <div class="status">

            <div class="pair">
                {#if playerData.armor > 0}
                    <Status
                            max={20}
                            value={playerData.armor}
                            color="var(--md-sys-color-secondary)"
                            alignRight={false}
                            icon="shield"
                    />
                {:else}
                    <div></div>
                {/if}

                {#if playerData.air < playerData.maxAir}
                    <Status
                            max={playerData.maxAir}
                            value={playerData.air}
                            color="var(--md-sys-color-primary)"
                            alignRight={true}
                    />
                {:else}
                    <div></div>
                {/if}
            </div>

            {#if playerData.gameMode !== "creative"}
                {#if playerData.absorption > 0}
                    <div class="pair">
                        <Status
                                max={maxAbsorption}
                                value={playerData.absorption}
                                color="var(--md-sys-color-tertiary)"
                                alignRight={false}
                        />

                        <div></div>
                    </div>
                {/if}
                <div class="pair">
                    <Status
                            max={playerData.maxHealth}
                            value={playerData.health}
                            color="var(--md-sys-color-error)"
                            alignRight={false}
                            icon="heart"
                    />
                    <Status
                            max={20}
                            value={playerData.food}
                            color="var(--md-sys-color-tertiary)"
                            alignRight={true}
                            icon="food"
                    />
                </div>
            {/if}
            {#if playerData.experienceLevel > 0}
                <Status
                        max={100} value={playerData.experienceProgress * 100}
                        color="var(--md-sys-color-primary)"
                        alignRight={false}
                        label={playerData.experienceLevel.toString()}
                />
            {/if}

        </div>

        <div class="hotbar-elements">
            <div class="slider" style="left: {currentSlot * 45}px"></div>
            <div class="slots" bind:this={slotsElement}>
                {#each [true, true, true, false, true, false, false, false, false] as filled}
                    <div class="slot">
                        {#if editorSample && filled}<span class="sample-item" aria-hidden="true"></span>{/if}
                    </div>
                {/each}
            </div>
        </div>

        {#if playerData?.offHandStack.identifier !== "minecraft:air"}
            <div class="offhand-slot"></div>
        {/if}
    </div>
{/if}

<style lang="scss">

  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 25px;
  }

  .status {
    display: flex;
    flex-direction: column;
    margin-bottom: 5px;
    row-gap: 5px;
    column-gap: 20px;
  }

  .hotbar-elements {
    background-color: var(--md-sys-color-surface-container-highest);
    position: relative;
    border-radius: var(--md-sys-shape-corner-md);
    overflow: hidden;

    .slider {
      border: solid 2px var(--md-sys-color-primary);
      height: 45px;
      width: 45px;
      position: absolute;
      border-radius: var(--md-sys-shape-corner-md);
      background-color: var(--md-sys-color-secondary-container);
    }

    .slots {
      display: flex;
    }

    .slot {
      height: 45px;
      width: 45px;
    }
  }

  .sample-item { position:relative; z-index:1; display:block; width:20px; height:20px; margin:12px auto; border-radius:var(--md-sys-shape-corner-xs); background:var(--md-sys-color-tertiary); }

  .offhand-slot {
    height: 45px;
    width: 45px;
    border-radius: var(--md-sys-shape-corner-md);
    background-color: var(--md-sys-color-surface-container-highest);
    position: absolute;
    bottom: 0;
    left: -65px;
  }

  .item-name {
    color: var(--md-sys-color-on-surface);
    font-size: 14px;
    margin: 0 auto 15px;
    font-weight: 500;
    background-color: var(--md-sys-color-surface-container-highest);
    padding: 5px 8px;
    border-radius: var(--md-sys-shape-corner-md);
    width: max-content;
  }

  .overlay-message {
    text-align: center;
    color: var(--md-sys-color-on-surface);
    margin-bottom: 15px;
    overflow: hidden;
  }
</style>
