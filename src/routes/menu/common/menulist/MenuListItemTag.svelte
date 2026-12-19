<script lang="ts">
    export let text: string;
    export let variant: "default" | "error" = "default";
</script>

<div class="tag" class:error={variant === "error"}>
    {text}
</div>

<style>
.tag{font:var(--md-sys-typescale-label-sm);padding:0 6px;border-radius:var(--md-sys-shape-corner-full,9999px);background:var(--md-sys-color-secondary-container);color:var(--md-sys-color-on-secondary-container);white-space:nowrap;}.tag.error{background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container);}
</style>
