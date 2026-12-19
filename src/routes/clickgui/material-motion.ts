// Material Web v2.5.0 md.sys.motion.easing.emphasized-decelerate and duration.short2/short3.
// Svelte expects a scalar easing function, not a CSS timing function.
export const duration = (ms: number) => matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms;
const curve = (t: number, a: number, b: number) => 3*(1-t)*(1-t)*t*a + 3*(1-t)*t*t*b + t*t*t;
export function decelerate(x: number) {
  if (x <= 0 || x >= 1) return x;
  let lo=0, hi=1;
  for (let i=0; i<16; i++) { const m=(lo+hi)/2; if(curve(m,0.05,0.1)<x) lo=m; else hi=m; }
  return curve((lo+hi)/2,0.7,1);
}
