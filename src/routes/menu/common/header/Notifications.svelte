<script lang="ts">
    import {materialFade} from "../materialFade";

    import {notification, type TNotification} from "./notification_store";
    import {onMount, tick} from "svelte";

    let current: TNotification | null = null;
    let pending: TNotification | null = null;
    let visible = false;
    let leaving = false;
    let mounted = false;
    let dismissTimeout: ReturnType<typeof setTimeout> | undefined;

    function showPending() {
        if (!mounted) {
            return;
        }

        current = pending;
        pending = null;
        leaving = false;
        visible = current !== null;
    }

    async function hideCurrent() {
        clearTimeout(dismissTimeout);
        if (leaving || !current) {
            return;
        }

        leaving = true;
        await tick();
        if (mounted) {
            visible = false;
        }
    }

    function scheduleDismiss() {
        if (!mounted || leaving || !visible || !current) {
            return;
        }

        dismissTimeout = setTimeout(hideCurrent, (current.delay ?? 3) * 1000);
    }

    onMount(() => {
        mounted = true;
        const unsubscribe = notification.subscribe((value) => {
            if (!value) {
                return;
            }

            pending = {...value};
            notification.set(null);

            if (current) {
                hideCurrent();
            } else {
                showPending();
            }
        });

        return () => {
            mounted = false;
            unsubscribe();
            clearTimeout(dismissTimeout);
        };
    });
</script>

<div class="notifications">
    {#if visible && current}
        <div class="notification"
             transition:materialFade|global
             on:introend={scheduleDismiss}
             on:outroend={showPending}>
            <div class="icon" class:error={current.error}>
                <img src="img/hud/notification/icon-info.svg" alt="info">
            </div>
            <div class="title">{current.title}</div>
            <div class="message">{current.message}</div>
        </div>
    {/if}
</div>

<style>
.notifications{position:relative;flex:0 1 420px;min-width:0;} .notification{position:relative;z-index:3;display:grid;grid-template:"a b" auto "a c" auto / auto minmax(0,1fr);align-items:center;gap:0 12px;padding:10px 16px;border-radius:var(--md-sys-shape-corner-xs,4px);background:var(--md-sys-color-inverse-surface);color:var(--md-sys-color-inverse-on-surface);} .title{grid-area:b;font:var(--md-sys-typescale-label-lg);} .message{grid-area:c;font:var(--md-sys-typescale-body-md);overflow-wrap:anywhere;} .icon{grid-area:a;} .icon img{width:24px;filter:brightness(.2);} .icon.error{color:var(--md-sys-color-error);} @media(max-width:780px){.notifications:has(.notification){position:fixed;left:16px;right:16px;bottom:16px;z-index:10;}}
</style>
