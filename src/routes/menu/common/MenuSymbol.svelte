<script lang="ts">
    export let icon:string;
    const glyphs:Record<string,string> = {
        singleplayer:"person", multiplayer:"groups", realms:"public", liquidbounce:"water_drop", options:"settings",
        proxymanager:"lan", clickgui:"tune", "back-large":"arrow_back", back:"arrow_back", exit:"power_settings_new",
        eye:"visibility", "change-background":"wallpaper", user:"person", "plus-circle":"add", clipboard:"content_paste",
        disconnect:"link_off", info:"info", lock:"lock", pen:"edit", "pen-2":"edit", plane:"flight",
        play:"play_arrow", refresh:"refresh", server:"dns", search:"search", trash:"delete", favorite:"star_outline",
        "favorite-filled":"star", random:"shuffle", check:"check", customize:"palette", scripts:"code", book:"menu_book",
        close:"close", "select-arrow":"expand_more", premium:"verified", "liquidbounce.net":"language",
        tick:"check_box_outline_blank","tick-checked":"check_box",star:"star"
    };
    $: key=icon.replace(/^icon-/, "").replace(/\.svg$/, "");
    $: symbol=glyphs[key];
</script>
{#if symbol}
    <span class="symbol" aria-hidden="true">{symbol}</span>
{:else}
    <!-- Keep the upstream artwork for third-party service brands. -->
    <img src={`img/menu/icon-${key}.svg`} alt="" aria-hidden="true"/>
{/if}
<style>
.symbol {font-family:"Material Symbols";font-weight:400;font-feature-settings:"liga";font-size:inherit;line-height:1;letter-spacing:normal;text-transform:none;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;direction:ltr;-webkit-font-smoothing:antialiased;}
img{display:block;width:1em;height:1em;object-fit:contain;}
</style>
