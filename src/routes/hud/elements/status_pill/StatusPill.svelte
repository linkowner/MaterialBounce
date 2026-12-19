<script lang="ts">
    import {onMount, untrack} from "svelte";
    import {listen} from "../../../../integration/ws";
    import {materialFade} from "../../materialMotion";
    import {
        currentMeasurements, displayValue, localTime, NO_MEASUREMENTS, readFps, readPlayer, selectedMetrics, type Measurements, type Metric
    } from "./telemetry";

    let {settings = {}, editorSample = false}: {settings?: {metrics?: unknown}; editorSample?: boolean} = $props();

    const presentation: Record<Metric,{icon: string; unit: string}> = {
        Ping: {icon:"network_ping", unit:"ms"},
        Speed: {icon:"speed", unit:"b/s"},
        FPS: {icon:"monitoring", unit:"FPS"},
        Coordinates: {icon:"map", unit:"XYZ"},
        Altitude: {icon:"height", unit:"Y"},
        Direction: {icon:"explore", unit:""},
        Health: {icon:"favorite", unit:"HP"},
        Hunger: {icon:"restaurant", unit:""},
        Armor: {icon:"shield", unit:""},
        "XP Level": {icon:"star", unit:"XP"},
        "Local Time": {icon:"schedule", unit:""},
    };
    let metrics = $derived(selectedMetrics(settings.metrics));
    let liveSamples = $state(NO_MEASUREMENTS);
    const example: Measurements = {
        Ping: 38, Speed: 5.2, FPS: 144, Coordinates: "126 · 64 · −82", Altitude: 64, Direction: "SW",
        Health: "18/20", Hunger: "17/20", Armor: "12/20", "XP Level": 28, "Local Time": "16:32",
    };
    let samples = $derived(editorSample ? example : liveSamples);
    let player: ReturnType<typeof readPlayer> | undefined;
    let fps: ReturnType<typeof readFps> | undefined;

    let cachedMinute: number | undefined;
    let cachedClock: string | undefined;

    function refresh() {
        const wantsClock = metrics.includes("Local Time");
        if (wantsClock) {
            const now = new Date();
            const minute = Math.floor(now.getTime() / 60_000);
            if (minute !== cachedMinute) {
                cachedMinute = minute;
                cachedClock = localTime(now);
            }
        }
        const next = currentMeasurements(player, fps, performance.now(), wantsClock ? cachedClock : undefined);
        if (metrics.some(metric => next[metric] !== liveSamples[metric])) liveSamples = next;
    }

    // Preview and live are separately mounted instances, not a toggled runtime mode.
    if (untrack(() => !editorSample)) {
        listen("clientPlayerData", event => {player = readPlayer(event?.playerData, performance.now());});
        listen("fps", event => {fps = readFps(event?.fps, performance.now());});
        listen("disconnect", () => {player = undefined; fps = undefined; liveSamples = NO_MEASUREMENTS;});

        // Sample existing events without sending any requests or repainting on every game tick.
        onMount(() => {
            const interval = window.setInterval(refresh, 200);
            return () => window.clearInterval(interval);
        });
    }
</script>

{#if metrics.length}
    <ul class="status-pill" class:many={metrics.length > 3} role="list" aria-label={editorSample ? "Status Pill preview" : "Status Pill"} in:materialFade>
        {#each metrics as metric (metric)}
            {@const measured = samples[metric]}
            <li class="metric" data-metric={metric.toLowerCase().replaceAll(" ", "-")} data-available={measured !== undefined}>
                <span class="symbol" aria-hidden="true">{presentation[metric].icon}</span>
                {#if metric !== "FPS"}<span class="visually-hidden">{metric}</span>{/if}
                <span class="value">
                    {#if measured === undefined}
                        <span class="visually-hidden">Unavailable</span>
                        <span aria-hidden="true">—</span>
                    {:else}
                        {displayValue(metric, measured)}
                    {/if}
                </span>
                {#if presentation[metric].unit}<span class="unit">{presentation[metric].unit}</span>{/if}
            </li>
        {/each}
    </ul>
{:else if editorSample}
    <div class="status-pill placeholder">Status Pill</div>
{/if}

<style>
    .status-pill {
        display: inline-flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        min-block-size: var(--md-sys-space-500);
        max-inline-size: min(100%, 560px, calc(100vw - var(--md-sys-space-400)));
        gap: var(--md-sys-space-50) var(--md-sys-space-150);
        padding: var(--md-sys-space-50) var(--md-sys-space-150);
        border-radius: var(--md-sys-shape-corner-full);
        border: 1px solid var(--md-sys-color-outline-variant);
        color: var(--md-sys-color-on-surface);
        background-color: var(--md-sys-color-surface-container-high);
        font: var(--md-sys-typescale-label-lg);
        list-style: none;
        white-space: nowrap;
    }
    .metric {
        display: inline-flex;
        width: max-content;
        min-width: 0;
        max-width: 100%;
        align-items: center;
        gap: var(--md-sys-space-50);
    }
    .metric + .metric {
        border-inline-start: 1px solid var(--md-sys-color-outline-variant);
        padding-inline-start: var(--md-sys-space-150);
    }
    .many .metric + .metric {
        border-inline-start: none;
        padding-inline-start: 0;
    }
    .symbol {
        flex: none;
        color: var(--md-sys-color-primary);
        font: 400 18px/1 "Material Symbols";
        font-feature-settings: "liga";
        letter-spacing: normal;
    }
    .value {
        text-align: end;
        font-variant-numeric: tabular-nums;
        min-width: 3ch;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .metric[data-metric="local-time"] .value { min-width: 5ch; }
    .unit, .metric[data-available="false"] .value, .placeholder {
        color: var(--md-sys-color-on-surface-variant);
    }
    .unit {
        font: var(--md-sys-typescale-label-md);
    }
    .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }
</style>
