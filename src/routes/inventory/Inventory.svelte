<script>
    import {materialFade} from "../menu/common/materialFade";
    import LiquidBounceLogo from "../../components/LiquidBounceLogo.svelte";

</script>

<div class="watermark" in:materialFade out:materialFade>
    <LiquidBounceLogo
        width="94px"
        height="35px"
        badgeFill="var(--md-sys-color-primary)"
    />
</div>

<style>
.watermark{position:fixed;right:8px;bottom:8px;display:flex;align-items:center;padding:0 8px;border-radius:var(--md-sys-shape-corner-sm,8px);background:var(--md-sys-color-surface-container);pointer-events:none;}
</style>
