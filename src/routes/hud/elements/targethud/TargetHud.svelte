<script lang="ts">
    import ArmorStatus from "./ArmorStatus.svelte";
    import {listen} from "../../../../integration/ws.js";
    import type {PlayerData} from "../../../../integration/types";
    import {REST_BASE} from "../../../../integration/host";
    import {materialFade} from "../../materialMotion";
    import HealthProgress from "./HealthProgress.svelte";
    import type {TargetChangeEvent} from "../../../../integration/events";

    export let editorSample = false;
    type TargetView = Pick<PlayerData, "username" | "actualHealth" | "absorption" | "armor" | "maxHealth" | "uuid" | "armorItems">;
    let target: TargetView | null = editorSample ? {
        username: "Sample Player", actualHealth: 16, absorption: 0, armor: 12, maxHealth: 20,
        uuid: "", armorItems: []
    } : null;
    let visible = true;

    let hideTimeout: number;

    function startHideTimeout() {
        hideTimeout = setTimeout(() => {
            visible = false;
        }, 1000);
    }

    if (!editorSample) {
        listen("targetChange", (data: TargetChangeEvent) => {
            target = data.target;
            visible = true;
            clearTimeout(hideTimeout);
            startHideTimeout();
        });
        startHideTimeout();
    }
</script>

{#if visible && target != null}
    <div class="targethud" transition:materialFade>
        <div class="main-wrapper">
            <div class="avatar">
                {#if !editorSample}<img src="{REST_BASE}/api/v1/client/resource/skin?uuid={target.uuid}" alt="avatar" />{/if}
            </div>
    
            <div class="name">{target.username}</div>
            <div class="health-stats">
                <div class="stat">
                    <div class="value">{Math.floor(target.actualHealth)}</div>
                    <img
                            class="icon"
                            src="img/hud/targethud/icon-health.svg"
                            alt="health"
                    />
                </div>
                {#if target.absorption > 0}
                    <div class="stat">
                        <div class="value">{Math.floor(target.absorption)}</div>
                        <img
                                class="icon"
                                src="img/hud/targethud/icon-absorption.svg"
                                alt="absorption"
                        />
                    </div>
                {/if}
                <div class="stat">
                    <div class="value">{Math.floor(target.armor)}</div>
                    <img
                            class="icon"
                            src="img/hud/targethud/icon-armor.svg"
                            alt="armor"
                    />
                </div>
            </div>
            <div class="armor-stats">
                {#if editorSample}
                    <img class="sample-armor" src="img/hud/targethud/icon-armor.svg" alt="">
                {/if}
                {#if target.armorItems[3]?.count > 0}
                    <ArmorStatus itemStack={target.armorItems[3]} />
                {/if}
                {#if target.armorItems[2]?.count > 0}
                    <ArmorStatus itemStack={target.armorItems[2]} />
                {/if}
                {#if target.armorItems[1]?.count > 0}
                    <ArmorStatus itemStack={target.armorItems[1]} />
                {/if}
                {#if target.armorItems[0]?.count > 0}
                    <ArmorStatus itemStack={target.armorItems[0]} />
                {/if}
            </div>
        </div>    
        
        <HealthProgress maxHealth={target.maxHealth + target.absorption} health={target.actualHealth + target.absorption} />
    </div>
{/if}

<style lang="scss">

    .targethud {
        background-color: var(--md-sys-color-surface-container-highest);
        border-radius: var(--md-sys-shape-corner-md);
        overflow: hidden;
    }

    .main-wrapper {
        display: grid;
        grid-template-areas:
            "a b d"
            "a c d";
        column-gap: 10px;
        padding: 10px 15px;
    }

    .name {
        grid-area: b;
        color: var(--md-sys-color-on-surface);
        font: var(--md-sys-typescale-title-sm);
        align-self: flex-end;
    }

    .health-stats {
        grid-area: c;
        display: flex;
        column-gap: 10px;

        .stat {
            .value {
                color: var(--md-sys-color-on-surface-variant);
                font: var(--md-sys-typescale-label-md);
                font-variant-numeric: tabular-nums;
                min-width: 18px;
                display: inline-block;
            }
        }
    }

    .armor-stats {
        grid-area: d;
        display: flex;
        align-items: center;
        column-gap: 10px;
        padding-left: 5px;
    }

    .sample-armor { width: 30px; height: 30px; }

    .avatar {
        grid-area: a;
        height: 50px;
        width: 50px;
        position: relative;
        image-rendering: pixelated;
        background-image: url("/img/steve.png");
        background-repeat: no-repeat;
        background-size: cover;
        border-radius: var(--md-sys-shape-corner-md);
        overflow: hidden;

        // Face is the 8x8 square at (8, 8) of a 64-wide skin, at whatever resolution the texture has.
        img {
            position: absolute;
            width: 800%;
            left: -100%;
            top: -100%;
        }
    }
</style>
