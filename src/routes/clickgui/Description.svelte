<script lang="ts">
    import {duration, decelerate} from "./material-motion";
    import {fly} from "svelte/transition";
    import {description, type TDescription} from "./clickgui_store";

    let data: TDescription | null = null;

    description.subscribe((v) => {
        data = v;
    });

    let element: HTMLElement | null = null;
    let left = 0;
    let anchor: "right" | "left" = "right";

    $: {
        if (data?.x !== undefined && element !== null) {
            anchor = data.anchor;
            if (data.anchor === "left") {
                left = data.x - element.clientWidth - 20;
            } else {
                left = data.x + 20;
            }
        }
    }
</script>

{#key data}
    {#if data !== null}
        <div transition:fly|global={{easing: decelerate, duration: duration(150), x: anchor === "right" ? -10 : 10}} class="description-wrapper"
             style="top: {data.y}px; left: {left}px;" bind:this={element}>
            <div class="description" class:right={anchor === "left"}>
                <div class="text">{data.description}</div>
            </div>
        </div>
    {/if}
{/key}

<style lang="scss">

 .description-wrapper { position:fixed; z-index:9999999999; transform:translateY(-50%); pointer-events:none; max-width:min(28ch,70vw); }
 .description { color:var(--md-sys-color-inverse-on-surface);background:var(--md-sys-color-inverse-surface);border-radius:var(--md-sys-shape-corner-xs,4px); }
 .text { padding:8px 12px; overflow-wrap:anywhere;font:var(--md-sys-typescale-body-sm,400 12px/16px Roboto,sans-serif); }

</style>
