<script lang="ts">
    import {materialFade} from "../../materialFade";
    import ToolTip from "../../ToolTip.svelte";
    import {
        directLoginToCrackedAccount,
        getAccounts,
        getSession,
        loginToAccount,
        openScreen,
        randomUsername
    } from "../../../../../integration/rest";
    import {onMount} from "svelte";
    import {listen} from "../../../../../integration/ws";
    import {location} from "svelte-spa-router";

    import type {Account} from "../../../../../integration/types";
    import Avatar from "./Avatar.svelte";
    import {notification} from "../notification_store";
    import RippleLoader from "../../RippleLoader.svelte";
    import {isLoggingIn} from "../../../altmanager/altmanager_store";
    import {escapeLayer} from "../../../../../integration/escape";

    let username = "";
    let service = "";
    let avatar = "";
    let online = true;

    let expanded = false;
    let accountElement: HTMLElement;
    let headerElement: HTMLElement;

    let searchQuery = "";
    let accounts: Account[] = [];

    $: renderedAccounts = accounts.filter(a => a.username.toLowerCase().includes(searchQuery.toLowerCase()) || searchQuery === "");

    $: inAccountManager = $location === "/altmanager";


    async function refreshSession() {
        const session = await getSession();
        username = session.username;
        service = session.service;
        avatar = session.avatar;
        online = session.online;
    }

    async function refreshAccounts() {
        accounts = await getAccounts();
    }

    onMount(async () => {
        await refreshSession();
        await refreshAccounts();
    });

    listen("session", async () => {
        await refreshSession();
    });

    listen("accountManagerRemoval", async () => {
        await refreshAccounts();
    });

    listen("accountManagerAddition", async () => {
        await refreshAccounts();
    });

    function handleWindowClick(e: MouseEvent) {
        if (!accountElement.contains(e.target as Node)) {
            expanded = false;
            searchQuery = "";
        }
    }

    function handleSelectClick(e: MouseEvent) {
        if (!expanded) {
            // Prevent icon buttons from opening quick switcher
            expanded = !(e.target as HTMLElement).classList.contains("icon");
        } else {
            expanded = !headerElement.contains(e.target as Node);
        }

        if (!expanded) {
            searchQuery = "";
        }
    }

    const layer = escapeLayer(() => {
        expanded = false;
        searchQuery = "";
    });
    $: layer.setOpen(expanded);

    async function login(account: Account) {
        notification.set({
            title: "AltManager",
            message: "Logging in...",
            error: false
        });

        await loginToAccount(account.id);
    }

    async function loginWithRandomUsername() {
        const username = await randomUsername();
        await directLoginToCrackedAccount(username, false);
    }
</script>

<svelte:window on:click={handleWindowClick}/>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="account" class:expanded bind:this={accountElement} on:click={handleSelectClick}>
    <div class="header" bind:this={headerElement}>
        <button type="button" class="account-trigger" aria-label={username || "Account"} aria-expanded={expanded}></button>
        {#if $isLoggingIn}
            <div class="avatar-wrapper" transition:materialFade>
                <RippleLoader size={68} />
            </div>
        {:else}
            <div class="avatar-wrapper">
                <object data={avatar} type="image/png" class="avatar" aria-label="avatar" in:materialFade>
                    <img src="img/steve.png" alt=avatar class="avatar">
                </object>
            </div>
        {/if}
        <div class="username">{username}</div>
        <div class="account-type">
            {#if online}
                <span class="online">{service}</span>
            {:else}
                <span class="offline">{service}</span>
            {/if}
        </div>
        <div class="buttons">
            <button class="icon-button" aria-label="Random username" type="button" on:click|stopPropagation={loginWithRandomUsername}>
                <ToolTip text="Random username"/>

                <img class="icon" src="img/menu/account/icon-random.svg" alt="random username">
            </button>
            <button class="icon-button" aria-label="Change account" disabled={inAccountManager} type="button"
                    on:click|stopPropagation={() => openScreen("altmanager")}>
                <ToolTip text="Change account"/>

                <img class="icon" src="img/menu/icon-pen.svg" alt="change account">
            </button>
        </div>
    </div>

    {#if expanded}
        <div class="quick-switcher" transition:materialFade|global>
            <!-- svelte-ignore a11y_autofocus -->
            <input type="text" autofocus class="account-search" aria-label="Search accounts" placeholder="Search..." bind:value={searchQuery}>

            {#if accounts.length > 0}
                {#if renderedAccounts.length > 0}
                    <div class="account-list">
                        {#each renderedAccounts as a}
                            <button type="button" on:click={() => login(a)} class="account-item"
                                 transition:materialFade|global
                                 class:active={a.username === username}>
                                <Avatar url={a.avatar}/>
                                <div class="username">{a.username}</div>
                                <div class="type">{a.type}</div>
                            </button>
                        {/each}
                    </div>
                {:else}
                    <div class="placeholder">No results</div>
                {/if}
            {:else}
                <div class="placeholder">Account list is empty</div>
            {/if}
        </div>
    {/if}
</div>

<style>
.account{position:relative;z-index:3;width:clamp(200px,28vw,320px);} .header{position:relative;display:grid;grid-template:"a b c" auto "a d c" auto / auto minmax(0,1fr) auto; gap:0 8px;align-items:center;padding:6px 8px 6px 12px;min-height:56px;border-radius:var(--md-sys-shape-corner-lg,16px);background:var(--md-sys-color-surface-container);cursor:pointer;} .avatar-wrapper{grid-area:a;position:relative;width:36px;height:36px;display:grid;place-items:center;} .avatar{width:100%;height:100%;border-radius:50%;object-fit:cover;} .username{grid-area:b;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:var(--md-sys-typescale-label-lg);color:var(--md-sys-color-on-surface);} .account-type,.type{grid-area:d;font:var(--md-sys-typescale-body-sm);color:var(--md-sys-color-on-surface-variant);} .account-trigger{position:absolute;inset:0;border:none;background:transparent;border-radius:inherit;cursor:pointer;z-index:1;} .buttons{position:relative;z-index:2;grid-area:c;display:flex;} .icon-button{width:36px;height:40px;position:relative;border:none;border-radius:50%;color:inherit;background:transparent;cursor:pointer;display:grid;place-items:center;} .icon-button:disabled{opacity:.38;cursor:default;} .icon-button:hover:not(:disabled){background:var(--md-sys-color-surface-container-highest);} .icon{width:20px;height:20px;object-fit:contain;} .quick-switcher{position:absolute;inset:calc(100% + 4px) 0 auto;z-index:10;background:var(--md-sys-color-surface-container-high);color:var(--md-sys-color-on-surface);border-radius:var(--md-sys-shape-corner-md,12px);padding:8px;} .account-search{width:100%; border:1px solid var(--md-sys-color-outline); border-radius:var(--md-sys-shape-corner-xs,4px);color:var(--md-sys-color-on-surface);background:transparent;padding:0 12px;height:44px;font:var(--md-sys-typescale-body-md);} .account-list{overflow-y:auto;max-height:40vh;} .account-item{display:grid;grid-template:"a b" auto "a d" auto / auto minmax(0,1fr);column-gap:12px;align-items:center;text-align:start;width:100%;background:transparent;border:0;cursor:pointer;padding:8px;color:inherit;} .account-item:hover,.account-item:focus-visible{background:var(--md-sys-color-surface-container-highest);} .account-item.active{background:var(--md-sys-color-secondary-container);} .placeholder{padding:12px;color:var(--md-sys-color-on-surface-variant);font:var(--md-sys-typescale-body-md);}
</style>
