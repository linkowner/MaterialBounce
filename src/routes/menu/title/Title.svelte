<script lang="ts">
    import MainButton from "./buttons/MainButton.svelte";
    import ChildButton from "./buttons/ChildButton.svelte";
    import ButtonContainer from "../common/buttons/ButtonContainer.svelte";
    import IconTextButton from "../common/buttons/IconTextButton.svelte";
    import IconButton from "../common/buttons/IconButton.svelte";
    import {
        openLink,
        exitClient,
        getClientUpdate,
        openScreen,
        toggleBackgroundShaderEnabled,
        toggleBasicMode
    } from "../../../integration/rest";

    import {onMount} from "svelte";
    import {notification} from "../common/header/notification_store";
    import {escapeLayer} from "../../../integration/escape";
    import {prefetchServers} from "../multiplayer/server_store";

    let regularButtonsShown = true;
    let clientButtonsShown = false;

    onMount(() => {
        setTimeout(async () => {
            const clientUpdate = await getClientUpdate();

            if (clientUpdate.update) {
                notification.set({
                    title: `LiquidBounce ${clientUpdate.update.clientVersion} has been released!`,
                    message: `Download it from liquidbounce.net!`,
                    error: false,
                    delay: 99999999
                });
            }
        }, 2000);
    });

    function toggleButtons() {
        if (clientButtonsShown) {
            clientButtonsShown = false;
            regularButtonsShown = true;
        } else {
            regularButtonsShown = false;
            clientButtonsShown = true;
        }
    }

    const layer = escapeLayer(toggleButtons);
    $: layer.setOpen(clientButtonsShown);
</script>

<div class="title-screen">


    <div class="content">
        <div class="main-buttons">
            {#if regularButtonsShown}
                <MainButton title="Singleplayer" icon="singleplayer"
                            on:click={() => openScreen("singleplayer")}/>

                <MainButton title="Multiplayer" icon="multiplayer"
                            on:mouseenter={prefetchServers}
                            on:click={() => openScreen("multiplayer")}>
                    <ChildButton title="Realms" icon="realms"
                                 on:click={() => openScreen("multiplayer_realms")}/>
                </MainButton>
                <MainButton title="LiquidBounce" icon="liquidbounce" on:click={toggleButtons}/>
                <MainButton title="Options" icon="options" on:click={() => openScreen("options")}/>
            {:else if clientButtonsShown}
                <MainButton title="Proxy Manager" icon="proxymanager" on:click={() => openScreen("proxymanager")}
                           />
                <MainButton title="Click GUI" icon="clickgui" on:click={() => openScreen("clickgui")}/>
                <!-- <MainButton title="Scripts" icon="scripts"/> -->
                <MainButton title="Back" icon="back-large" on:click={toggleButtons}/>
            {/if}
        </div>

        <div class="additional-buttons">
            <ButtonContainer>
                <IconTextButton icon="icon-exit.svg" title="Exit" on:click={exitClient}/>
                <IconTextButton icon="icon-eye.svg" title="Basic Mode" on:click={toggleBasicMode}/>
                <IconButton icon="change-background" title="Toggle Shader" on:click={toggleBackgroundShaderEnabled}/>
            </ButtonContainer>
        </div>

        <div class="social-buttons">
            <ButtonContainer>
                <IconButton title="Forum" icon="nodebb" on:click={() => openLink("MAINTAINER_FORUM")}/>
                <IconButton title="GitHub" icon="github" on:click={() => openLink("MAINTAINER_GITHUB")}/>
                <IconButton title="Discord" icon="discord" on:click={() => openLink("MAINTAINER_DISCORD")}/>
                <IconButton title="Twitter" icon="twitter" on:click={() => openLink("MAINTAINER_TWITTER")}/>
                <IconButton title="YouTube" icon="youtube" on:click={() => openLink("MAINTAINER_YOUTUBE")}/>
                <IconTextButton title="liquidbounce.net" icon="icon-liquidbounce.net.svg"
                                on:click={() => openLink("CLIENT_WEBSITE")}/>
            </ButtonContainer>
        </div>
    </div>
</div>

<style>
.title-screen {position:relative; isolation:isolate; display:flex; flex:1; min-height:0;}
.content { display:grid; width:100%; min-height:0; grid-template:"a a" minmax(0,1fr) "b c" auto / auto 1fr; gap:16px; }
.main-buttons { grid-area:a; width:min(100%,520px); margin:auto; display:flex; flex-direction:column; gap:2px; padding:4px; max-height:100%; overflow-y:auto; }
.additional-buttons {grid-area:b;} .social-buttons {grid-area:c; justify-self:end;}
@media (max-width:760px){.content{grid-template:"a" minmax(0,1fr) "b" auto "c" auto / 1fr; gap:4px;} .additional-buttons,.social-buttons {justify-self:center;}}
@media(max-height:460px){.main-buttons {margin:0 auto;} .content{row-gap:2px;} }

</style>
