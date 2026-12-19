<script lang="ts">
    export let value: string;
</script>

<button class="setting-button" on:click>{value}</button>

<style lang="scss">
  .setting-button {
    
    font-weight: 500;
    font:var(--md-sys-typescale-label-lg);
    color: var(--clickgui-text-color);
    background-color: var(--clickgui-button-background-color);
    border: none;
    padding: 6px 10px;
    border-radius: 3px;
    width: 100%;
    cursor: pointer;
    transition: ease background-color .2s;

    &:hover {
      background-color: var(--clickgui-button-hover-background-color);
    }
  }
</style>
