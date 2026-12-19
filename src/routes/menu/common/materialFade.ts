import type { TransitionConfig } from "svelte/transition";

/** A standard Material opacity transition; native dialogs/ripples animate themselves. */
export function materialFade(node: Element): TransitionConfig {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return { duration: 0 };
    const tokens = getComputedStyle(node);
    const duration = Number.parseFloat(tokens.getPropertyValue("--md-sys-motion-duration-short3")) || 150;
    const curve = tokens.getPropertyValue("--md-sys-motion-easing-standard").trim();
    const [x1, y1, x2, y2] = (curve.match(/[.\d]+/g) || ["0.2", "0", "0", "1"]).map(Number);
    const bezier = (u: number, a: number, b: number) =>
        3 * (1-u) ** 2 * u * a + 3 * (1-u) * u ** 2 * b + u ** 3;
    const easing = (t: number) => {
        if (t <= 0 || t >= 1) return t;
        let lo=0, hi=1;
        for (let i=0; i<12; ++i) {
            const mid=(lo+hi)/2;
            if (bezier(mid,x1,x2)<t) lo=mid; else hi=mid;
        }
        return bezier((lo+hi)/2,y1,y2);
    };
    return {duration, easing, css: (t) => `opacity:${t}`};
}
