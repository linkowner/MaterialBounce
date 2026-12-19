<script lang="ts">
    import type {ItemStack} from "../../../../integration/types";
    import {listen} from "../../../../integration/ws";
    import type {ClientPlayerInventoryEvent, PlayerInventory} from "../../../../integration/events";
    import ItemStackView from "./ItemStackView.svelte";
    import {onMount} from "svelte";
    import {getPlayerInventory} from "../../../../integration/rest";

    export let rowLength: number;
    export let backgroundColor: string = "var(--md-sys-color-surface-container-highest)";
    export let gap: string = "var(--md-sys-space-100, 8px)";
    export let getRenderedStacks: (inventory: PlayerInventory) => ItemStack[] = () => [];
    export let sampleStacks: ItemStack[] | undefined = undefined;

    let inventory: PlayerInventory | undefined;
    let stacks: ItemStack[] = [];

    if (!sampleStacks) listen("clientPlayerInventory", (data: ClientPlayerInventoryEvent) => {
        inventory = data.inventory;
    });

    if (!sampleStacks) onMount(async () => {
        inventory = await getPlayerInventory();
    });

    $: stacks = sampleStacks ?? (inventory ? getRenderedStacks(inventory) : []);
</script>

<div class="inventory" style="
    background-color: {backgroundColor};
    gap: {gap};
    --row-length: {rowLength};
">
    {#each stacks as stack (stack)}
        <ItemStackView {stack} editorSample={sampleStacks !== undefined}/>
    {/each}
</div>

<style lang="scss">
  .inventory {
    padding: 4px;
    border-radius: var(--md-sys-shape-corner-md);
    display: grid;
    grid-template-columns: repeat(var(--row-length), 1fr);
  }
</style>
