<script lang="ts">
    import {onMount} from "svelte";
    import {getConnectionDetails, getGameWindow} from "../../../integration/rest";
    import {listen} from "../../../integration/ws";
    import type {ConnectionDetails, GameWindow} from "../../../integration/types";
    import type {ConnectionDetailsEvent} from "../../../integration/events";

    interface Part {
        text: string;
        value?: boolean;
    }

    let details: ConnectionDetails | null = $state(null);
    let gameWindow: GameWindow | null = $state(null);
    let innerHeight = $state(0);

    // One GUI pixel and the GUI row under the status text, which the client draws at height / 2 - 80
    const guiPixelFor = (window: GameWindow | null, height: number) => window ? height / window.height * window.scaleFactor : 0;
    const guiPixel = $derived(guiPixelFor(gameWindow, innerHeight));
    const topFor = (window: GameWindow | null, pixel: number) => window ? (Math.floor(window.scaledHeight / 2) - 62) * pixel : 0;
    const top = $derived(topFor(gameWindow, guiPixel));
    const parts = $derived(details ? sentence(details) : []);

    function sentence({remoteAddress, serverAddress, proxy}: ConnectionDetails): Part[] {
        if (proxy) {
            return [
                {text: "Through proxy "},
                {text: remoteAddress, value: true},
                {text: " to "},
                {text: serverAddress, value: true}
            ];
        }

        return [
            {text: "Direct to "},
            {text: serverAddress, value: true},
            {text: ` (${remoteAddress})`}
        ];
    }

    async function updateGameWindow() {
        gameWindow = await getGameWindow();
    }

    listen("scaleFactorChange", updateGameWindow);

    listen("connectionDetails", (event: ConnectionDetailsEvent) => {
        details = event.details;
    });

    onMount(async () => {
        await updateGameWindow();
        const current = await getConnectionDetails();
        // An event received while fetching is newer
        details ??= current;
    });
</script>

<svelte:window bind:innerHeight onresize={updateGameWindow}/>

{#if details && gameWindow}
    <div class="connection-details" style="top: {top}px; font-size: {Math.max(12, 4 * guiPixel)}px">
        {#each parts as part}<span class:value={part.value}>{part.text}</span>{/each}
    </div>
{/if}

<style>
.connection-details{position:fixed;left:50%;transform:translateX(-50%);pointer-events:none;max-width:calc(100vw - 32px);width:max-content;text-align:center;padding:2px 8px;border-radius:var(--md-sys-shape-corner-xs,4px);background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface-variant);font-family:var(--md-ref-typeface-plain);overflow-wrap:anywhere;}.value{color:var(--md-sys-color-on-surface);font-weight:500;}
</style>
