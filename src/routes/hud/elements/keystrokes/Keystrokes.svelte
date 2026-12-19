<script lang="ts">
    import Key from "./Key.svelte";
    import {onMount} from "svelte";
    import {getMinecraftKeybinds} from "../../../../integration/rest";
    import type {MinecraftKeybind} from "../../../../integration/types";
    import {listen} from "../../../../integration/ws";

    export let editorSample = false;
    const exampleKey = (label: string): MinecraftKeybind => ({bindName:"", key:{translationKey:"", localized:label}});
    let keyForward: MinecraftKeybind | undefined = editorSample ? exampleKey("W") : undefined;
    let keyBack: MinecraftKeybind | undefined = editorSample ? exampleKey("S") : undefined;
    let keyLeft: MinecraftKeybind | undefined = editorSample ? exampleKey("A") : undefined;
    let keyRight: MinecraftKeybind | undefined = editorSample ? exampleKey("D") : undefined;
    let keyJump: MinecraftKeybind | undefined = editorSample ? exampleKey("Space") : undefined;

    async function updateKeybinds() {
        const keybinds = await getMinecraftKeybinds();

        keyForward = keybinds.find(k => k.bindName === "key.forward");
        keyBack = keybinds.find(k => k.bindName === "key.back");
        keyLeft = keybinds.find(k => k.bindName === "key.left");
        keyRight = keybinds.find(k => k.bindName === "key.right");
        keyJump = keybinds.find(k => k.bindName === "key.jump");
    }

    if (!editorSample) {
        onMount(updateKeybinds);
        listen("keybindChange", updateKeybinds);
    }
</script>

<div class="keystrokes">
    <Key {editorSample} key={keyForward} gridArea="a" />
    <Key {editorSample} key={keyLeft} gridArea="b" />
    <Key {editorSample} key={keyBack} gridArea="c" />
    <Key {editorSample} key={keyRight} gridArea="d" />
    <Key {editorSample} key={keyJump} gridArea="e" />
</div>

<style lang="scss">
    .keystrokes {
      display: grid;
      grid-template-areas:
        ". a ."
        "b c d"
        "e e e";
      grid-template-columns: repeat(3, 50px);
      gap: 5px;
    }
</style>