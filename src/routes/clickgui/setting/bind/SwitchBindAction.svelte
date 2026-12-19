<script lang="ts">
    import type {BindAction} from "../../../../integration/types";
    import "@material/web/labs/segmentedbutton/outlined-segmented-button.js";
    import "@material/web/labs/segmentedbuttonset/outlined-segmented-button-set.js";

    export let choices: BindAction[];
    export let chosen: BindAction;
    export let onchange: () => void;

    function select(event: Event) {
        const {selected, index} = (event as CustomEvent<{selected: boolean; index: number}>).detail;
        const next = choices[index];
        if (!selected || !next || next === chosen) return;
        chosen = next;
        onchange();
    }
</script>

<md-outlined-segmented-button-set aria-label="Bind action" on:segmented-button-set-selection={select}>
    {#each choices as choice (choice)}
        <md-outlined-segmented-button label={choice} selected={choice === chosen} noCheckmark={true}></md-outlined-segmented-button>
    {/each}
</md-outlined-segmented-button-set>

<style>
    md-outlined-segmented-button-set { max-width:100%; min-width:0; }
    md-outlined-segmented-button {
        --md-outlined-segmented-button-label-text-font:var(--md-ref-typeface-plain);
    }
</style>
