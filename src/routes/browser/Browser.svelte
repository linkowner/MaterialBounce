<script lang="ts">
    import "@material/web/button/filled-button.js";
    import "@material/web/button/text-button.js";
    import "@material/web/iconbutton/icon-button.js";
    import type {Browser} from "../../integration/types.js";
    import {onMount} from "svelte";
    import {
        browserForceReload,
        browserGoBack,
        browserGoForward,
        browserNavigate,
        browserReload,
        getBrowser
    } from "../../integration/rest.js";
    import {listen} from "../../integration/ws";
    import type {BrowserUrlChangeEvent} from "../../integration/events";
    import {delay} from "../../integration/util";

    let browser: Browser;

    async function loadBrowser() {
        browser = await getBrowser();
    }

    onMount(async () => {
        await delay(250);
        await loadBrowser();
    });

    async function onKeyPress(event: KeyboardEvent) {
        if (event.key === "Enter") {
            await browserNavigate(browser.url);
        }
    }

    async function handleGo() {
        await browserNavigate(browser.url);
    }

    async function handleBack() {
        await browserGoBack();
    }

    async function handleForward() {
        await browserGoForward();
    }

    async function handleReload() {
        await browserReload();
    }

    async function handleForceReload() {
        await browserForceReload();
    }

    listen("browserUrlChange", (e: BrowserUrlChangeEvent) => {
        browser.url = e.url;
    });
</script>

{#if browser}
    <div class="browser-controls" role="toolbar" aria-label="Browser">
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-icon-button aria-label="Back" title="Back" on:click={handleBack}><span class="symbol">arrow_back</span></md-icon-button>
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-icon-button aria-label="Forward" title="Forward" on:click={handleForward}><span class="symbol">arrow_forward</span></md-icon-button>
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-icon-button aria-label="Reload" title="Reload" on:click={handleReload}><span class="symbol">refresh</span></md-icon-button>
        <div class="address-bar">
            <input id="url" aria-label="URL" bind:value={browser.url} on:keypress={onKeyPress} placeholder="Enter URL"/>
        </div>
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-filled-button on:click={handleGo}>Go</md-filled-button>
        <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions (Material Web provides a native button in its shadow root.) -->
<md-text-button on:click={handleForceReload}>Force Reload</md-text-button>
    </div>
{/if}
<style>
.browser-controls{position:fixed;inset:auto 8px 8px;display:flex;align-items:center;gap:4px;padding:4px 8px;background:var(--md-sys-color-surface-container);color:var(--md-sys-color-on-surface);border-radius:var(--md-sys-shape-corner-lg,16px);}
.symbol{font:400 24px/1 "Material Symbols";font-feature-settings:"liga";} .address-bar{min-width:0;flex:1;} input{width:100%;height:40px;padding:0 12px;border:1px solid var(--md-sys-color-outline);border-radius:var(--md-sys-shape-corner-xs,4px);color:var(--md-sys-color-on-surface);font:var(--md-sys-typescale-body-md);background:var(--md-sys-color-surface);} input:focus-visible{outline:2px solid var(--md-sys-color-primary);outline-offset:-2px;}
@media(max-width:480px){.browser-controls{flex-wrap:wrap;}.address-bar{order:-1;flex-basis:100%;}}
</style>