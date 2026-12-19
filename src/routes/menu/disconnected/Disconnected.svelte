<script lang="ts">
    import Account from "../common/header/account/Account.svelte";
    import SwitchSetting from "../common/setting/SwitchSetting.svelte";
    import ButtonSetting from "../common/setting/ButtonSetting.svelte";
    import {AutoReconnect} from "./autoReconnect.svelte";
    import {listen} from "../../../integration/ws";
    import {isLoggingIn} from "../altmanager/altmanager_store";

    const auto = new AutoReconnect();
    let accountHovered = $state(false);

    $effect(() => auto.run($isLoggingIn || accountHovered));

    listen("accountManagerLogin", () => auto.reconnect());

    const reconnectTitle = $derived(
        auto.reconnecting ? "Reconnecting..." : auto.enabled ? `Reconnecting in ${auto.secondsLeft}s` : "Reconnect"
    );
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="account" onmouseenter={() => accountHovered = true} onmouseleave={() => accountHovered = false}>
    <Account/>
</div>

<div class="reconnect">
    <ButtonSetting title={reconnectTitle} disabled={$isLoggingIn} on:click={() => auto.reconnect()}/>
    <SwitchSetting title="Auto reconnect" value={auto.enabled} on:change={() => auto.toggle()}/>
</div>

<style>
.account{position:fixed;top:8px;right:8px;} .reconnect{position:fixed;bottom:8px;left:8px;display:flex;gap:12px;align-items:center;padding:4px 12px 4px 4px;border-radius:var(--md-sys-shape-corner-lg,16px);background:var(--md-sys-color-surface-container);}
</style>
