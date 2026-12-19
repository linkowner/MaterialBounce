<script lang="ts">
    import type {ItemStack} from "../../../integration/types";
    import Watermark from "../elements/Watermark.svelte";
    import ArrayList from "../elements/ArrayList.svelte";
    import BlockCounter from "../elements/BlockCounter.svelte";
    import ClosedCaptions from "../elements/ClosedCaptions.svelte";
    import Effects from "../elements/Effects.svelte";
    import Image from "../elements/Image.svelte";
    import KeyBinds from "../elements/KeyBinds.svelte";
    import Scoreboard from "../elements/Scoreboard.svelte";
    import Text from "../elements/Text.svelte";
    import HotBar from "../elements/hotbar/HotBar.svelte";
    import GenericPlayerInventory from "../elements/inventory/GenericPlayerInventory.svelte";
    import Keystrokes from "../elements/keystrokes/Keystrokes.svelte";
    import Notification from "../elements/notifications/Notification.svelte";
    import StatusPill from "../elements/status_pill/StatusPill.svelte";
    import TabGui from "../elements/tabgui/TabGui.svelte";
    import TargetHud from "../elements/targethud/TargetHud.svelte";

    const {name, componentId, settings = {}, width, height} = $props<{
        name: string;
        componentId?: string;
        settings?: Record<string, any>;
        width?: number;
        height?: number;
    }>();

    const itemCounts = [0, 7, 3, 5, 11, 64, 15, 2, 0];
    const inventoryTypes = ["ArmorItems", "Inventory", "CraftingInventory", "EnderChestInventory", "InventoryStatistics"];
    const narrowInventory = $derived(name === "ArmorItems" || name === "InventoryStatistics");
    const stacks = $derived(inventoryTypes.includes(name) ? exampleStacks() : []);
    const notificationSeverity = $derived(typeof settings.severities?.[0] === "string" ? settings.severities[0] : "INFO");

    function countSlots() {
        switch (name) {
            case "ArmorItems":
            case "CraftingInventory": return 4;
            case "InventoryStatistics": return Array.isArray(settings.items) && settings.items.length > 0 ? settings.items.length : 5;
            default: return 27;
        }
    }

    function columns() {
        switch (name) {
            case "ArmorItems": return settings.layout === "Horizontal" ? 4 : 1;
            case "CraftingInventory": return 2;
            case "InventoryStatistics": return Math.max(1, Math.min(9, Number(settings.rowLength) || 1));
            default: return 9;
        }
    }

    function exampleStacks(): ItemStack[] {
        return Array.from({length: countSlots()}, (_, i) => {
            const count = narrowInventory ? 1 + (name === "InventoryStatistics" ? (i + 1) * 3 : 0) : itemCounts[i % itemCounts.length];
            return {identifier: count ? "sample" : "minecraft:air", count, damage: 0, maxDamage: 0, displayName: "Sample item"};
        });
    }
</script>

<div class="widget-example" data-widget-preview={name} aria-label={name + " preview"}>
    {#if name === "Watermark"}
        <Watermark/>
    {:else if name === "StatusPill"}
        <StatusPill {settings} editorSample/>
    {:else if name === "TargetHud"}
        <TargetHud editorSample/>
    {:else if name === "ArrayList"}
        <ArrayList {settings} editorSample/>
    {:else if name === "Notifications"}
        <Notification title="Client Notification" message="This is an example notification." severity={notificationSeverity}/>
    {:else if name === "Keystrokes"}
        <Keystrokes editorSample/>
    {:else if name === "KeyBinds"}
        <KeyBinds editorSample/>
    {:else if name === "Scoreboard"}
        <Scoreboard settings={{show:["Header","Name","Score"], ...settings}} editorSample/>
    {:else if name === "TabGui"}
        <TabGui editorSample/>
    {:else if name === "Effects"}
        <Effects editorSample/>
    {:else if name === "BlockCounter"}
        <BlockCounter {settings} editorSample/>
    {:else if name === "Hotbar"}
        <HotBar editorSample/>
    {:else if inventoryTypes.includes(name)}
        <GenericPlayerInventory rowLength={columns()} sampleStacks={stacks}
                                backgroundColor={narrowInventory ? "transparent" : undefined}
                                gap={narrowInventory ? "2px" : undefined}/>
    {:else if name === "ClosedCaptions"}
        <ClosedCaptions editorSample/>
    {:else if name === "Text"}
        <Text {settings} editorSample/>
    {:else if name === "Taco"}
        <img class="taco" src="img/hud/taco/taco.gif" alt="Taco">
    {:else if name === "Image"}
        {#if componentId && settings.source?.active === "File" && settings.source.value?.file}
            <Image {componentId} {settings}/>
        {:else}
            <div class="placeholder image">
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24" aria-hidden="true"><path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm2 0v14h14V5zm8 7 4 5H7l3-4 2 2z"/></svg>
                Image preview
            </div>
        {/if}
    {:else}
        <div class="placeholder" style:width={width ? width + "px" : undefined} style:height={height ? height + "px" : undefined}
             class:measured={width !== undefined && height !== undefined}>
            <span>{name}</span><small>Shape preview</small>
        </div>
    {/if}
</div>

<style>
    .widget-example { user-select:none; color:var(--md-sys-color-on-surface); width:max-content; }
    .taco { display:block; height:60px; }
    .placeholder {
        display:grid; place-content:center; justify-items:center; padding:8px; min-width:120px; min-height:68px;
        color:var(--md-sys-color-on-surface-variant); background:var(--md-sys-color-surface-container);
        outline:1px dashed var(--md-sys-color-outline); outline-offset:-1px; border-radius:var(--md-sys-shape-corner-md);
        font:var(--md-sys-typescale-label-md); overflow:hidden;
    }
    .placeholder.measured { min-width:0; min-height:0; }
    .image { width:128px; height:80px; gap:4px; }
</style>
