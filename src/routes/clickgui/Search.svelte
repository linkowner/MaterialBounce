<script lang="ts">
    import type {ConfigurableSetting, Module} from "../../integration/types";
    import {getModuleSettings, setModuleEnabled} from "../../integration/rest";
    import {listen} from "../../integration/ws";
    import type {ClickGuiValueChangeEvent, KeyboardKeyEvent, ModuleToggleEvent} from "../../integration/events";
    import {highlightModuleName} from "./clickgui_store";
    import {onMount} from "svelte";
    import {convertToSpacedString, spaceSeperatedNames} from "../../theme/theme_config";
    import {isClickGuiScreen} from "../../util/utils";
    import {escapeLayer} from "../../integration/escape";

    export let modules: Module[];
    export let embedded = false;
    export let available = true;

    let resultElements: HTMLElement[] = [];
    let searchContainerElement: HTMLElement;
    let autoFocus: boolean = true
    let searchInputElement: HTMLElement;
    let query: string;
    let filteredModules: Module[] = [];
    let selectedIndex = 0;
    let hasFocus = false;
    let showKeyboardFocus = false;

    type SearchableModule = {
        raw: Module;
        lowerName: string;
        lowerAliases: string[];
    };

    // Cache lowercase names/aliases to avoid repeated toLowerCase() per keystroke.
    let searchableModules: SearchableModule[] = [];
    $: searchableModules = modules.map(m => ({
        raw: m,
        lowerName: m.name.toLowerCase(),
        lowerAliases: m.aliases.map(a => a.toLowerCase()),
    }));

    function reset(clearHighlight = true) {
        filteredModules = [];
        query = "";
        if (clearHighlight) $highlightModuleName = null;
    }

    const layer = escapeLayer(() => reset());
    $: layer.setOpen(!!query);
    $: if (!available && query) reset();

    function filterModules(resetIndex: boolean) {
        if (!query) {
            reset();
            return;
        }

        if (resetIndex) {
            selectedIndex = 0;
        }

        const pureQuery = query.toLowerCase().replaceAll(" ", "");

        filteredModules = searchableModules.filter(({ raw, lowerName, lowerAliases }) => {
            return lowerName.includes(pureQuery)
                || lowerAliases.some(a => a.includes(pureQuery));
        }).map(it => it.raw);
    }

    function locate(name: string) {
        $highlightModuleName = name;
        if (embedded) reset(false);
    }

    async function handleKeyDown(e: KeyboardKeyEvent) {
        if (!available || !isClickGuiScreen(e.screen)) {
            return;
        }

        if (filteredModules.length === 0 || e.action === 0) {
            return;
        }

        switch (e.key) {
            case "key.keyboard.down":
                selectedIndex = (selectedIndex + 1) % filteredModules.length;
                break;
            case "key.keyboard.up":
                selectedIndex =
                    (selectedIndex - 1 + filteredModules.length) %
                    filteredModules.length;
                break;
            case "key.keyboard.enter":
                await toggleModule(
                    filteredModules[selectedIndex].name,
                    !filteredModules[selectedIndex].enabled,
                );
                break;
            case "key.keyboard.tab":
                const m = filteredModules[selectedIndex]?.name;
                if (m) {
                    locate(m);
                }
                break;
        }

        resultElements[selectedIndex]?.scrollIntoView({
            behavior: "instant",
            block: "nearest",
        });
    }

    function handleBrowserKeyDown(e: KeyboardEvent) {
        if (filteredModules.length && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Tab")) {
            e.preventDefault();
        }
    }

    async function toggleModule(name: string, enabled: boolean) {
        await setModuleEnabled(name, enabled);
    }

    function handleWindowClick(e: MouseEvent) {
        if (query && !searchContainerElement.contains(e.target as Node) && !hasFocus) {
            reset();
        }
    }

    function handleMouseOut() {
        hasFocus = false;
        if (query) reset();
    }

    function handleWindowKeyDown(event: KeyboardEvent) {
        if (event.key === "Tab") showKeyboardFocus = true;
        if (!available || document.activeElement !== document.body) {
            return;
        }

        if (available && autoFocus) {
            searchInputElement.focus();
        }
    }

    function applyValues(configurable: ConfigurableSetting) {
        autoFocus = configurable.value.find(v => v.name === "SearchBarAutoFocus")?.value as boolean ?? true;
    }

    onMount(async () => {
        const clickGuiSettings = await getModuleSettings("ClickGUI");
        applyValues(clickGuiSettings);

        if (available && autoFocus) {
            searchInputElement.focus();
        }
    });

    listen("moduleToggle", (e: ModuleToggleEvent) => {
        const mod = modules.find((m) => m.name === e.moduleName);
        if (!mod) {
            return;
        }
        mod.enabled = e.enabled;

        // Refilter modules to update enabled state
        filterModules(false);
    });

    listen("keyboardKey", handleKeyDown);

    listen("clickGuiValueChange", (e: ClickGuiValueChangeEvent) => {
        applyValues(e.configurable);
    });
</script>

<svelte:window on:click={handleWindowClick} on:keydown={handleWindowKeyDown}
               on:pointerdown={() => showKeyboardFocus = false} on:contextmenu={handleWindowClick}/>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div
        class="search" class:embedded
        class:has-results={query}
        class:has-focus={hasFocus}
        class:keyboard-focus={showKeyboardFocus}
        bind:this={searchContainerElement}
        on:mouseenter={() => hasFocus = true}
        on:mouseleave={handleMouseOut}
>
    <span class="md-icon search-icon" aria-hidden="true">search</span>
    <input
            type="text"
            class="search-input"
            placeholder="Search" aria-label="Search"
            spellcheck="false"
            bind:value={query}
            bind:this={searchInputElement}
            on:input={() => filterModules(true)}
            on:keydown={handleBrowserKeyDown}
    />

    {#if query}
        <div class="results">
            {#if filteredModules.length > 0}
                {#each filteredModules as {name, enabled, aliases}, index (name)}
                    <!-- svelte-ignore a11y-click-events-have-key-events -->
                    <!-- svelte-ignore a11y-no-static-element-interactions -->
                    <div
                            class="result"
                            class:enabled
                            on:click={() => toggleModule(name, !enabled)}
                            on:contextmenu|preventDefault={() => locate(name)}
                            class:selected={selectedIndex === index}
                            bind:this={resultElements[index]}
                    >
                        <div class="module-name">
                            {$spaceSeperatedNames ? convertToSpacedString(name) : name}
                        </div>
                        <div class="aliases">
                            {#if aliases.length > 0}
                                (aka {aliases.map(name => $spaceSeperatedNames ? convertToSpacedString(name) : name).join(", ")})
                            {/if}
                        </div>
                    </div>
                {/each}
            {:else}
                <div class="placeholder">No modules found</div>
            {/if}
        </div>
    {/if}
</div>

<style lang="scss">

  .search { position:absolute; z-index:999998; left:50%; top:68px; transform:translateX(-50%); width:min(600px,calc(100% - 32px)); border-radius:var(--md-sys-shape-corner-full,999px); background:var(--md-sys-color-surface-container-high); color:var(--md-sys-color-on-surface); }
  .search.embedded { left:0;top:0;transform:none;width:100%; }
  .search.keyboard-focus:has(.search-input:focus-visible) { box-shadow:inset 0 0 0 1px var(--md-sys-color-outline); }
  .search.has-results { border-radius:var(--md-sys-shape-corner-lg,16px); overflow:hidden; }
  .search-input { display:block; min-height:var(--studio-search-height,var(--md-sys-space-700)); width:100%; padding:0 var(--md-sys-space-300) 0 var(--md-sys-space-700); border:none; font:var(--md-sys-typescale-body-lg,400 16px/24px Roboto,sans-serif); color:inherit; background:transparent; }
  .search-icon { position:absolute; pointer-events:none; top:calc(var(--studio-search-height,var(--md-sys-space-700))/2); left:var(--md-sys-space-200); transform:translateY(-50%); color:var(--md-sys-color-on-surface-variant); font:400 24px/1 "Material Symbols"; }
  .search input.search-input:focus-visible { outline:none !important; }
  .search-input::placeholder,.aliases,.placeholder { color:var(--md-sys-color-on-surface-variant); }
  .results { max-height:min(320px,45cqh);overflow:auto;border-top:1px solid var(--md-sys-color-outline-variant);padding:4px 0; }
  .result,.placeholder { display:flex;align-items:center;gap:12px;padding:12px 24px;min-height:48px;overflow-wrap:anywhere;font:var(--md-sys-typescale-body-md,400 14px/20px Roboto,sans-serif); }
  .result { cursor:pointer; }
  .result.selected { background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container); }
  .result:hover { background:var(--m3-hover); }
  .result.enabled .module-name { color:var(--md-sys-color-primary);font-weight:500; }
  @container(max-height:480px) { .search:not(.embedded) { top:54px; } }

</style>
