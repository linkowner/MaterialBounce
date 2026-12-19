<script lang="ts">
    import ButtonContainer from "../common/buttons/ButtonContainer.svelte";
    import IconButton from "../common/buttons/IconButton.svelte";
    import {openScreen, toggleBasicMode} from "../../../integration/rest";

</script>

<!-- Clicks also reach the vanilla screen below, so this stays in its empty left strip. -->
<div class="basic-menu">
    <div class="buttons">
        <ButtonContainer vertical>
            <IconButton title="Full Mode" icon="liquidbounce" on:click={toggleBasicMode}/>
            <IconButton title="Click GUI" icon="clickgui" on:click={() => openScreen("clickgui")}/>
            <IconButton title="Alt Manager" icon="user" on:click={() => openScreen("altmanager")}/>
            <IconButton title="Proxy Manager" icon="proxymanager" on:click={() => openScreen("proxymanager")}/>
        </ButtonContainer>
    </div>
</div>

<style>
.basic-menu{position:fixed;inset:0 auto 0 0;display:flex;align-items:center;pointer-events:none;} .buttons{margin-left:4px;pointer-events:auto;} @media(max-width:560px){.buttons{zoom:.8;margin-left:0;}}
</style>
