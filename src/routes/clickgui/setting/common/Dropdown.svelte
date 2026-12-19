<script lang="ts">
    import {createEventDispatcher, tick} from "svelte";
    import {convertToSpacedString, spaceSeperatedNames} from "../../../../theme/theme_config";
    import {escapeLayer} from "../../../../integration/escape";

    export let name: string | null;
    export let options: string[];
    export let value: string;

    const dispatch = createEventDispatcher();

    let expanded = false;
    let dropdownHead: HTMLButtonElement;
    let optionsElement: HTMLDivElement;
    let optionsStyle = "";

    function portal(node: HTMLElement) {
        document.body.appendChild(node);

        return {
            destroy: () => node.remove()
        };
    }

    function inOptions(target: EventTarget | null) {
        return target instanceof Node && optionsElement?.contains(target);
    }

    function windowClickHide(event: MouseEvent) {
        if (event.target instanceof Node && (dropdownHead?.contains(event.target) || inOptions(event.target))) {
            return;
        }
        closeDropdown();
    }

    function closeOnOutsideScroll(event: Event) {
        // The popup is portalled to body. Its own native scroll still reaches
        // the window's capture listener, including while its thumb is dragged.
        if (!inOptions(event.target)) closeDropdown();
    }

    function updateValue(v: string) {
        value = v;
        expanded = false;
        dispatch("change");
    }

    async function toggleExpanded() {
        expanded = !expanded;
        if (!expanded) {
            return;
        }

        await tick();
        updateOptionsPosition();
    }

    function updateOptionsPosition() {
        if (!expanded || !optionsElement || !dropdownHead?.offsetWidth) {
            return;
        }

        const bounds = dropdownHead.getBoundingClientRect();
        const scale = bounds.width / dropdownHead.offsetWidth;
        if (!Number.isFinite(scale) || scale <= 0) return;

        const margin = 8;
        const below = Math.max(0, window.innerHeight - bounds.bottom - margin);
        const above = Math.max(0, bounds.top - margin);
        const desired = Math.min(320, window.innerHeight * 0.42, optionsElement.scrollHeight + 2) * scale;
        const openUp = desired > below && above > below;

        optionsStyle = [
            `left: ${bounds.left}px`,
            openUp ? `bottom: ${window.innerHeight - bounds.top}px` : `top: ${bounds.bottom}px`,
            `width: ${dropdownHead.offsetWidth}px`,
            `--dropdown-scale: ${scale}`,
            `--dropdown-origin: ${openUp ? "bottom left" : "top left"}`,
            `--dropdown-room: ${(openUp ? above : below) / scale}px`,
        ].join(";");
    }

    function closeDropdown() {
        expanded = false;
    }

    const layer = escapeLayer(closeDropdown);
    $: layer.setOpen(expanded);
</script>

<svelte:window
        on:click={windowClickHide}
        on:resize={updateOptionsPosition}
        on:scroll|capture={closeOnOutsideScroll}
/>
<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="dropdown" class:expanded>
    <button type="button" class="head" aria-expanded={expanded} bind:this={dropdownHead} on:click={toggleExpanded}>
        {#if name !== null}
            <span class="text">{$spaceSeperatedNames ? convertToSpacedString(name) : name}
                &bull; {$spaceSeperatedNames ? convertToSpacedString(value) : value}</span>
        {:else}
            <span class="text">{$spaceSeperatedNames ? convertToSpacedString(value) : value}</span>
        {/if}
    </button>

    {#if expanded}
        <div class="options" style={optionsStyle} use:portal bind:this={optionsElement}
             on:wheel|stopPropagation={() => {}}>
            {#each options as o (o)}
                <button type="button"
                        class="option"
                        class:active={o === value}
                        on:click={() => updateValue(o)}
                >
                    {$spaceSeperatedNames ? convertToSpacedString(o) : o}
                </button>
            {/each}
        </div>
    {/if}
</div>

<style lang="scss">
  @use "../../icon-settings-expand" as *;

  .dropdown {
    position: relative;

    &.expanded {
      .text::after {
        transform: translateY(-50%) rotate(0);
        opacity: 1;
      }

      .head {
        border-radius: 3px 3px 0 0;
      }
    }
  }

  .head {
    background-color: var(--clickgui-dropdown-trigger-background-color);
    padding: 6px 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    position: relative;
    border-radius: 3px;
    transition: ease border-radius .2s;

    .text {
      font-weight: 500;
      color: var(--clickgui-text-color);
      font:var(--md-sys-typescale-body-lg);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-right: 20px;
    }

    .text::after {
      @include icon-settings-expand();
    }
  }

  .options {
    --dropdown-scale: 1;

    padding: 6px 10px;
    background-color: var(--clickgui-dropdown-background-color);
    border: solid 1px var(--clickgui-dropdown-border-color);
    border-top: none;
    border-radius: 0 0 3px 3px;
    z-index: 999999;
    position: fixed;
    box-sizing: border-box;
    transform: scale(var(--dropdown-scale));
    transform-origin: var(--dropdown-origin, top left);

    .option {
      color: var(--clickgui-dropdown-option-color);
      font-weight: 500;
      font:var(--md-sys-typescale-body-lg);
      padding: 5px 0;
      cursor: pointer;
      text-align: center;
      transition: ease color 0.2s;

      &:hover {
        color: var(--clickgui-dropdown-option-hover-color);
      }

      &.active {
        color: var(--clickgui-dropdown-option-selected-color);
      }
    }
  }

 .head { width:100%; min-height:40px; text-align:left; border:0; border-radius:4px; }
 .head .text { font:var(--md-sys-typescale-body-lg); }
 .options { padding:4px 0;max-height:min(320px,42vh,var(--dropdown-room,320px));overflow:auto;
   overscroll-behavior:contain; border:1px solid var(--md-sys-color-outline-variant);border-radius:4px; background:var(--md-sys-color-surface-container-highest); }
 .options .option { display:block; width:100%;min-height:40px;padding:8px 12px;border:0;text-align:left;background:transparent;color:var(--md-sys-color-on-surface);font:var(--md-sys-typescale-body-lg); }
 .options .option:hover,.options .option:focus-visible { color:var(--md-sys-color-on-surface); background:color-mix(in srgb,var(--md-sys-color-on-surface) 8%,transparent); }
 .options .option.active { background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container); }

</style>
