export type Viewport = { width: number; height: number };
export type Geometry = { x: number; y: number; width: number; height: number };

// Desktop layout bounds, in the unscaled coordinates of ScaledClickGuiContent.
// A smaller viewport may override minima: both handles must always stay reachable.
const edge = 8;
const minimum = {width: 360, height: 300};
const preferred = {width: 1024, height: 640};
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n)));

function horizontal(viewport: Viewport) {
    const gap = viewport.width >= minimum.width + 2 * edge ? edge : 0;
    return {start: gap, end: viewport.width - gap};
}

function vertical(viewport: Viewport) {
    const gap = viewport.height >= minimum.height + 2 * edge ? edge : 0;
    return {start: gap, end: viewport.height - gap};
}

export function fitGeometry(frame: Geometry | null, viewport: Viewport): Geometry {
    const h = horizontal(viewport);
    const v = vertical(viewport);
    const maxWidth = h.end - h.start;
    const maxHeight = v.end - v.start;
    const width = clamp(frame?.width ?? preferred.width, Math.min(minimum.width, maxWidth), maxWidth);
    const height = clamp(frame?.height ?? preferred.height, Math.min(minimum.height, maxHeight), maxHeight);
    return moveGeometry({x: frame?.x ?? (viewport.width - width) / 2,
        y: frame?.y ?? (viewport.height - height) / 2, width, height}, viewport, 0, 0);
}

export function moveGeometry(frame: Geometry, viewport: Viewport, dx: number, dy: number): Geometry {
    const h = horizontal(viewport);
    const v = vertical(viewport);
    return {...frame, x: clamp(frame.x + dx, h.start, h.end - frame.width),
        y: clamp(frame.y + dy, v.start, v.end - frame.height)};
}

export function resizeGeometry(frame: Geometry, viewport: Viewport, dx: number, dy: number): Geometry {
    const maxWidth = horizontal(viewport).end - frame.x;
    const maxHeight = vertical(viewport).end - frame.y;
    // Only the moving edge changes. The fixed corner does not budge.
    return {...frame, width: clamp(frame.width + dx, Math.min(minimum.width, maxWidth), maxWidth),
        height: clamp(frame.height + dy, Math.min(minimum.height, maxHeight), maxHeight)};
}

export function decodeGeometry(raw: string | null): Geometry | null {
    if (!raw) return null;
    try {
        const frame: unknown = JSON.parse(raw);
        if (!frame || typeof frame !== 'object') return null;
        const {x, y, width, height} = frame as Partial<Geometry>;
        if (typeof x !== 'number' || typeof y !== 'number' || typeof width !== 'number' || typeof height !== 'number' ||
            ![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
        return {x, y, width, height};
    } catch { return null; }
}
