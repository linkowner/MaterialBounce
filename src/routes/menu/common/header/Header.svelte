<script lang="ts">
    import LiquidBounceLogo from "../../../../components/LiquidBounceLogo.svelte";
    import Account from "./account/Account.svelte";
    import Notifications from "./Notifications.svelte";
    import {listen} from "../../../../integration/ws";
    import type {
        AccountManagerAdditionEvent,
        AccountManagerLoginEvent,
        AccountManagerMessageEvent
    } from "../../../../integration/events";
    import {notification} from "./notification_store";



    listen("accountManagerAddition", (e: AccountManagerAdditionEvent) => {
        if (!e.error) {
            notification.set({
                title: "AltManager",
                message: `Successfully added account ${e.username}`,
                error: false
            });
        } else {
            notification.set({
                title: "AltManager",
                message: e.error,
                error: true
            });
        }
    });

    listen("accountManagerMessage", (e: AccountManagerMessageEvent) => {
        notification.set({
            title: "AltManager",
            message: e.message,
            error: false
        });
    });

    listen("accountManagerLogin", (e: AccountManagerLoginEvent) => {
        if (!e.error) {
            notification.set({
                title: "AltManager",
                message: `Successfully logged in to account ${e.username}`,
                error: false
            });
        } else {
            notification.set({
                title: "AltManager",
                message: e.error,
                error: true
            });
        }
    });
</script>

<div class="header">
    <div class="wordmark"><LiquidBounceLogo width="138px" height="52px" badgeFill="var(--md-sys-color-primary)" badgeTextFill="var(--md-sys-color-on-primary)"/></div>

    <Notifications/>

    <Account/>
</div>

<style>
.header {min-height:64px; display:flex; align-items:center; justify-content:space-between; gap:16px; width:100%; max-width:1280px; margin:auto; } .wordmark{display:flex; align-items:center;min-width:0;} @media(max-width:480px){.wordmark :global(svg){width:90px;}}
</style>
