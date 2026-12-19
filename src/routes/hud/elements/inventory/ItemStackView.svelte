<script lang="ts">
    import type {ItemStack} from "../../../../integration/types";
    import {mapToColor} from "../../../../util/color_utils";
    import {itemTextureUrl} from "../../../../integration/rest";

    export let stack: ItemStack;
    export let editorSample = false;

    const {count, damage, identifier, maxDamage, enchantments} = stack;

    const valueColor = mapToColor(120 * (maxDamage - damage) / maxDamage);
</script>

<div class="item-stack">
    {#if !editorSample && enchantments}
        <div class="mask" style="mask-image: url({itemTextureUrl(identifier)})"></div>
    {/if}
    {#if editorSample}
        {#if identifier !== "minecraft:air"}<span class="sample-item" aria-hidden="true"></span>{/if}
    {:else}
        <img class="item-icon" src={itemTextureUrl(identifier)} alt={identifier}/>
    {/if}

    <div class="durability-bar" class:hidden={damage === 0}>
        <div class="durability"
             style="width: {100 * (maxDamage - damage) / maxDamage}%; background-color: {valueColor}">
        </div>
    </div>

    <div class="count" class:hidden={count === 1 || identifier === "minecraft:air"} class:empty={count <= 0}>
        {count}
    </div>
</div>

<style lang="scss">

  .hidden {
    display: none;
  }

  .item-stack {
    position: relative;
    width: 32px;
    height: 32px;
  }

  .mask {
    position: absolute;
    background: radial-gradient(circle, var(--item-enchant-glow-start-color), var(--item-enchant-glow-end-color) 100%);
    mix-blend-mode: screen;
    scale: 105%;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    mask-size: cover;
  }

  .sample-item { position:absolute; inset:5px; background:var(--md-sys-color-tertiary); border-radius:var(--md-sys-shape-corner-xs); box-shadow:inset 4px 4px var(--md-sys-color-tertiary-container); }

  .item-icon {
    width: 100%;
    height: 100%;
  }

  .durability-bar {
    position: absolute;
    bottom: 0;
    left: 10%;
    width: 80%;
    height: 2px;
    background-color: var(--md-sys-color-secondary-container);
  }

  .durability {
    height: 100%;
    border-radius: var(--md-sys-shape-corner-full);
    transition: width var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
  }

  .count {
    position: absolute;
    bottom: 0;
    right: 0;
    font-size: 14px;
    font-weight: bold;
    text-shadow: 1px 1px var(--item-count-shadow-color); // This is inconsistent with other UI elements but it looks better so I will let it pass ~Senk Ju
    font-family: monospace;
  }
.durability-bar { border-radius:var(--md-sys-shape-corner-full); overflow:hidden; }
.count { min-width:16px; padding-inline:var(--md-sys-space-50, 4px); border-radius:var(--md-sys-shape-corner-full); background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container); font:var(--md-sys-typescale-label-sm); font-variant-numeric:tabular-nums; text-align:center; text-shadow:none; }
.count.empty { color:var(--md-sys-color-on-error); background:var(--md-sys-color-error); }
</style>
