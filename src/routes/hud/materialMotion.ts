import {fade, scale} from "svelte/transition";

// Google Material Web 2.5.0, tokens/versions/v0_192/_md-sys-motion.scss.
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
    const evaluate = (t: number, a: number, b: number) =>
        3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
    return (x: number) => {
        if (x <= 0 || x >= 1) return x;
        let low = 0;
        let high = 1;
        for (let i = 0; i < 16; i++) {
            const mid = (low + high) / 2;
            if (evaluate(mid, x1, x2) < x) low = mid;
            else high = mid;
        }
        return evaluate((low + high) / 2, y1, y2);
    };
}
const standard = cubicBezier(0.2, 0, 0, 1);
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const materialReorder = () => ({duration: reduced() ? 0 : 200, easing: standard});
export const materialFade = (node: Element) => fade(node, {duration: reduced() ? 0 : 100, easing: standard});
export const materialSnackbar = (node: Element) => reduced()
    ? fade(node, {duration: 0})
    // Fade and scale from 0.8, as in AndroidX SnackbarHost, with Material Web easing.
    : scale(node, {start: 0.8, duration: 200, easing: standard});
