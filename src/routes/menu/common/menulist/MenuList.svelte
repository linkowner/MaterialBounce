<script lang="ts">

    import {SortableList} from "@jhubbardsf/svelte-sortablejs";
    import "./menulist.scss";
    import {createEventDispatcher} from "svelte";

    export let sortable = false;
    export let elementCount = -1;

    let sortableElement: HTMLElement | undefined;
    let remountKey = 0;

    interface MenuListSortEvent {
        newOrder: number[];
        complete: () => void;
    }

    const dispatch = createEventDispatcher<{
        sort: MenuListSortEvent
    }>();

    function handleChange(e: any) {
        let completed = false;

        dispatch("sort", {
            newOrder: calculateNewOrder(e.oldIndex, e.newIndex, elementCount),
            complete: () => {
                if (!completed) {
                    completed = true;
                    remountKey++;
                }
            }
        });
    }

    function calculateNewOrder(oldIndex: number, newIndex: number, length: number): number[] {
        const a = Array.from({length}, (x, i) => i);
        a.splice(oldIndex, 1);
        a.splice(newIndex, 0, oldIndex);
        return a;
    }
</script>

<div class="menu-list">
    {#key remountKey}
        {#if sortable && elementCount > -1}
            <SortableList class="menu-list-items" onSort={handleChange} forceFallback={true} animation={150}>
                <slot/>
            </SortableList>
        {:else}
            <div class="menu-list-items">
                <slot/>
            </div>
        {/if}
    {/key}
</div>

<style>
.menu-list{flex:1;min-height:0;position:relative; margin-bottom:8px; background:var(--md-sys-color-surface-container);border-radius:var(--md-sys-shape-corner-lg,16px);overflow:hidden;}
</style>
