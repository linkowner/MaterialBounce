<script lang="ts">
    export let name: string;
    export let selected: boolean;

    $: iconPath = `img/hud/tabgui/${name.toLowerCase()}.svg`;
</script>

<div class="category" class:selected>
    <div class="icon">
        <span
            class="category-icon"
            aria-hidden="true"
            style:mask-image={"url(" + iconPath + ")"}
        >
            <img class="category-icon-size" src={iconPath} alt="" />
        </span>
    </div>
    <div class="name">
        {name}
    </div>
</div>

<style lang="scss">
  .category {
    display:flex;
    align-items:center;
    gap:var(--md-sys-space-100, 8px);
    min-height:32px;
    padding-inline:var(--md-sys-space-100, 8px);
    border-radius:var(--md-sys-shape-corner-full);
    color:var(--md-sys-color-on-surface-variant);
    transition:background-color var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard),
               color var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
  }
  .category.selected { background:var(--md-sys-color-secondary-container); color:var(--md-sys-color-on-secondary-container); }
  .name { font:var(--md-sys-typescale-label-lg); }
  .icon { width:24px; display:flex; align-items:center; justify-content:center; }
  .category-icon { display:inline-block; background:currentColor; mask-position:center; mask-repeat:no-repeat; mask-size:contain; }
  .category-icon-size { display:block; visibility:hidden; max-width:24px; max-height:24px; }
</style>
