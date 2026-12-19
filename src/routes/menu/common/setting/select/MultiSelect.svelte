<script lang="ts">
    import {materialFade} from "../../materialFade";

    import {createEventDispatcher} from "svelte";
    import GenericSelect from "./GenericSelect.svelte";

    export let options: string[];
    export let values: string[];
    export let title: string;

    const dispatch = createEventDispatcher<{
        change: { values: string[] }
    }>();

    function handleOptionClick(o: string) {
        if (values.includes(o)) {
            values = values.filter(v => v !== o);
        } else {
            values = [...values, o]
        }
        dispatch("change", {values});
    }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<!-- svelte-ignore a11y-no-static-element-interactions -->
<GenericSelect closeOnInternalClick={false}>
    <svelte:fragment slot="title">
        {title}
    </svelte:fragment>

    <svelte:fragment slot="options">
        {#each options as o}
            <button type="button" on:click={() => handleOptionClick(o)} class="option" class:active={values.includes(o)}
                 transition:materialFade|global>
                <span>{o}</span>
            </button>
        {/each}
    </svelte:fragment>
</GenericSelect>

<style>
.option{width:100%;min-height:48px;text-align:start;padding:4px 16px;border:0;background:transparent;color:var(--md-sys-color-on-surface);font:var(--md-sys-typescale-body-lg);cursor:pointer;} .option:hover,.option:focus-visible{background:var(--md-sys-color-surface-container-highest);} .option.active{background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);}
</style>
