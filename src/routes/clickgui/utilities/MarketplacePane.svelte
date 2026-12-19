<script lang="ts">
    import "@material/web/button/text-button.js";
    import "@material/web/iconbutton/icon-button.js";
    import "@material/web/progress/circular-progress.js";
    import "@material/web/list/list.js";
    import "@material/web/list/list-item.js";
    import "@material/web/labs/card/filled-card.js";
    import {listCatalogue, type CatalogueKind, type CataloguePage} from "./catalogue-client";

    type ThemeHeading = { name: string; version?: string; authors?: string[] };
    let {kind, currentTheme}: {kind: CatalogueKind; currentTheme?: ThemeHeading} = $props();

    let page = $state(1);
    let attempt = $state(0);
    let error = $state(false);
    let result = $state.raw<CataloguePage>();
    let title = $derived(kind === "themes" ? "Themes" : "Configs");

    // The parent mounts this pane only once a person opens its sidebar destination.
    $effect(() => {
        const requestedKind = kind;
        const requestedPage = page;
        void attempt;
        const request = new AbortController();
        error = false;
        result = undefined;
        listCatalogue(requestedKind, requestedPage, request.signal).then(data => {
            if (!request.signal.aborted) result = data;
        }).catch(() => {
            if (!request.signal.aborted) error = true;
        });
        return () => request.abort();
    });
</script>

<section class="catalogue" aria-label={title}>
    {#if kind === "themes" && currentTheme}
        <md-filled-card class="current">
            <div class="current-inner">
                <span class="symbol" aria-hidden="true">palette</span>
                <div class="identity">
                    <div class="label">Current theme</div>
                    <div class="name">{currentTheme.name}</div>
                    {#if currentTheme.version}
                        <div class="secondary">{currentTheme.version}</div>
                    {/if}
                </div>
            </div>
        </md-filled-card>
    {/if}
    <div class="results" aria-busy={!error && !result}>
        {#if error}
            <div class="status">
                <p role="status">Marketplace unavailable.</p>
                <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Material Web provides a native button.) -->
                <md-text-button onclick={() => ++attempt}>Retry</md-text-button>
            </div>
        {:else if !result}
            <div class="status loading" role="status">
                <md-circular-progress indeterminate aria-label="Loading"></md-circular-progress>
            </div>
        {:else if !result.items.length}
            <p class="status" role="status">{kind === "themes" ? "No themes found." : "No configs found."}</p>
        {:else}
            <md-list role="list" aria-label={title}>
                {#each result.items as row (row.id)}
                    <md-list-item type="text" role="listitem">
                        <span class="symbol" aria-hidden="true" slot="start">{kind === "themes" ? "palette" : "description"}</span>
                        <span class="row-title" slot="headline" dir="auto">{row.name}</span>
                        {#if row.secondary}
                            <span class="secondary" slot="supporting-text" dir="auto">{row.secondary}</span>
                        {/if}
                        {#if row.current || row.installed}
                            <span class="label row-status" slot="end">{row.current ? "Current" : "Installed"}</span>
                        {/if}
                    </md-list-item>
                {/each}
            </md-list>
        {/if}
    </div>
    {#if result && result.pages > 1}
        <nav class="navigation" aria-label="Pages">
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Material Web provides a native button.) -->
            <md-icon-button aria-label="Previous page" title="Previous page" disabled={result.current <= 1} onclick={() => page = Math.max(1, (result?.current ?? 1) - 1)}>
                <span class="symbol" aria-hidden="true">chevron_left</span>
            </md-icon-button>
            <span class="label" aria-live="polite">{result.current} / {result.pages}</span>
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (Material Web provides a native button.) -->
            <md-icon-button aria-label="Next page" title="Next page" disabled={result.current >= result.pages} onclick={() => page = (result?.current ?? 1) + 1}>
                <span class="symbol" aria-hidden="true">chevron_right</span>
            </md-icon-button>
        </nav>
    {/if}
</section>

<style>
.catalogue {
    display:flex;
    flex-direction:column;
    width:100%;
    min-width:0;
    min-height:0;
    max-height:100%;
    gap:var(--md-sys-space-100);
    color:var(--md-sys-color-on-surface);
}
.current { flex:none; }
.current-inner {
    display:flex;
    align-items:center;
    padding:var(--md-sys-space-200);
    gap:var(--md-sys-space-200);
}
.current-inner .symbol { color:var(--md-sys-color-primary); }
.name { font:var(--md-sys-typescale-title-md); overflow-wrap:anywhere; }
.row-title,.secondary { overflow-wrap:anywhere; }
.secondary { color:var(--md-sys-color-on-surface-variant); font:var(--md-sys-typescale-body-md); }
.label { color:var(--md-sys-color-on-surface-variant); font:var(--md-sys-typescale-label-md); }
.row-status { white-space:nowrap; }
.results {
    flex:1 1 auto;
    min-height:0;
    overflow:auto;
    border-radius:var(--md-sys-shape-corner-md);
    background-color:var(--md-sys-color-surface-container);
}
md-list { --md-list-container-color:transparent; }
md-list-item .symbol { color:var(--md-sys-color-on-surface-variant); }
.status {
    display:flex;
    align-items:center;
    justify-content:center;
    gap:var(--md-sys-space-100);
    min-height:72px;
    padding:var(--md-sys-space-200);
    color:var(--md-sys-color-on-surface-variant);
    font:var(--md-sys-typescale-body-md);
}
.loading { --md-circular-progress-size:24px; }
.navigation { display:flex; flex:none; align-items:center; justify-content:flex-end; padding-inline:var(--md-sys-space-100); }
.symbol { display:inline-flex; font:400 24px/1 "Material Symbols"; font-feature-settings:"liga"; white-space:nowrap; }
</style>
