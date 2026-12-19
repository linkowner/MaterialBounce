<script lang="ts">
    import {materialFade} from "./materialFade";

    import {onMount, tick} from "svelte";
    import {portal} from "../../../integration/util";
    import {location} from "svelte-spa-router";
    import {routeChangeStart} from "../../../integration/router";

    export let text: string;


    let element: HTMLElement;
    let shown = false;
    let x = 0;
    let y = 0;

    function updatePosition() {
        const parent = element.parentElement;
        if (!parent) return;

        const bounding = parent.getBoundingClientRect();

        x = bounding.left + bounding.width / 2;
        y = bounding.top;
    }

    async function show() {
        updatePosition();
        shown = true;
        await tick();
        updatePosition();
    }

    function hide() {
        shown = false;
    }

    onMount(() => {
        const unsubscribeRouteChangeStart = routeChangeStart.subscribe(hide);
        const unsubscribeLocation = location.subscribe(hide);
        const parent = element.parentElement;
        if (!parent) {
            return () => {
                unsubscribeRouteChangeStart();
                unsubscribeLocation();
            };
        }

        parent.addEventListener("mouseenter", show);
        parent.addEventListener("focusin", show);
        parent.addEventListener("mouseleave", hide);
        parent.addEventListener("focusout", hide);

        return () => {
            unsubscribeRouteChangeStart();
            unsubscribeLocation();
            parent.removeEventListener("mouseenter", show);
            parent.removeEventListener("focusin", show);
            parent.removeEventListener("mouseleave", hide);
            parent.removeEventListener("focusout", hide);
        };
    });
</script>

<div bind:this={element}>
    {#if shown}
        <div transition:materialFade class="tooltip"
             style="left: {x}px; top: {y}px;" use:portal>{text}</div>
    {/if}
</div>

<style>
.tooltip{position:fixed;z-index:9999;transform:translate(-50%,calc(-100% - 4px));max-width:calc(100vw - 16px);white-space:nowrap;padding:4px 8px;border-radius:var(--md-sys-shape-corner-xs,4px);background:var(--md-sys-color-inverse-surface);color:var(--md-sys-color-inverse-on-surface);font:var(--md-sys-typescale-body-sm);pointer-events:none;}
</style>
