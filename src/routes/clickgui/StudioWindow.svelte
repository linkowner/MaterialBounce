<script lang="ts">
    import {onMount, type Snippet} from "svelte";
    import {decodeGeometry, fitGeometry, moveGeometry, resizeGeometry,
        type Geometry, type Viewport} from "./studio-geometry";

    let {children, toolbar, title = "ClickGUI", storageKey = "material3-studio.window.v1"}: {
        children: Snippet;
        toolbar?: Snippet;
        title?: string;
        storageKey?: string;
    } = $props();

    type Mode = "move" | "resize";
    type Gesture = {mode: Mode; pointer: number; x: number; y: number; start: Geometry;
        scaleX: number; scaleY: number};

    let canvas: HTMLDivElement;
    let viewport: Viewport = {width: 0, height: 0};
    let preferred: Geometry | null = null;
    let frame = $state<Geometry | null>(null);
    let gesture: Gesture | null = null;
    let dragging = $state<Mode | null>(null);
    let status = $state("");
    const uid = $props.id();

    function updateViewport() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height || (viewport.width === width && viewport.height === height)) return;
        // Do not save an automatic clamp as the user's preference. A temporary
        // small viewport (e.g. GUI scale) must not permanently shrink the window.
        if (gesture) endGesture();
        viewport = {width, height};
        frame = fitGeometry(preferred, viewport);
    }

    function save() {
        if (!frame) return;
        preferred = $state.snapshot(frame);
        try { localStorage.setItem(storageKey, JSON.stringify(preferred)); } catch {
            // Disabled storage does not prevent moving or resizing.
        }
    }

    function announce(mode: Mode) {
        if (!frame) return;
        status = mode === "resize" ? `Window size: ${frame.width} by ${frame.height}` :
            `Window position: ${frame.x} from left, ${frame.y} from top`;
    }

    function begin(event: PointerEvent, mode: Mode) {
        if (!frame || gesture || event.button !== 0 || event.isPrimary === false) return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        event.preventDefault();
        (event.currentTarget as HTMLButtonElement).focus({preventScroll: true});
        gesture = {mode, pointer: event.pointerId, x: event.clientX, y: event.clientY,
            start: $state.snapshot(frame), scaleX: rect.width / viewport.width, scaleY: rect.height / viewport.height};
        dragging = mode;
    }

    function applyDelta(start: Geometry, mode: Mode, dx: number, dy: number) {
        frame = (mode === "move" ? moveGeometry : resizeGeometry)(start, viewport, dx, dy);
    }

    function follow(event: PointerEvent) {
        const active = gesture;
        if (!active || active.pointer !== event.pointerId) return;
        if (event.pointerType === "mouse" && event.buttons === 0) { endGesture(); return; }
        if (event.cancelable) event.preventDefault();
        applyDelta(active.start, active.mode, (event.clientX - active.x) / active.scaleX,
            (event.clientY - active.y) / active.scaleY);
    }

    function endGesture(event?: PointerEvent) {
        if (!gesture || (event && event.pointerId !== gesture.pointer)) return;
        const {mode, start, x, y, scaleX, scaleY} = gesture;
        if (event?.type === "pointerup") {
            applyDelta(start, mode, (event.clientX - x) / scaleX, (event.clientY - y) / scaleY);
        }
        gesture = null;
        dragging = null;
        if (frame && (Object.keys(start) as (keyof Geometry)[]).some(key => frame?.[key] !== start[key])) {
            save();
            announce(mode);
        }
    }

    function handleKeyboard(event: KeyboardEvent, mode: Mode) {
        if (!frame || gesture || event.ctrlKey || event.altKey || event.metaKey) return;
        const step = event.shiftKey ? 24 : 8;
        let dx = 0, dy = 0;
        switch (event.key) {
            case "ArrowLeft": dx = -step; break;
            case "ArrowRight": dx = step; break;
            case "ArrowUp": dy = -step; break;
            case "ArrowDown": dy = step; break;
            default: return;
        }
        event.preventDefault();
        event.stopPropagation();
        applyDelta(frame, mode, dx, dy);
        save();
        announce(mode);
    }

    onMount(() => {
        try { preferred = decodeGeometry(localStorage.getItem(storageKey)); } catch { /* optional storage */ }
        updateViewport();
        const observer = new ResizeObserver(updateViewport);
        observer.observe(canvas);
        // Do not use element pointer capture here: some client WebView pointer
        // bridges never deliver subsequent captured events. Window listeners
        // are inert outside a gesture that began on one of our two handles.
        window.addEventListener("pointermove", follow, {passive: false});
        window.addEventListener("pointerup", endGesture);
        window.addEventListener("pointercancel", endGesture);
        const blur = () => endGesture();
        window.addEventListener("blur", blur);
        return () => {
            endGesture();
            observer.disconnect();
            window.removeEventListener("pointermove", follow);
            window.removeEventListener("pointerup", endGesture);
            window.removeEventListener("pointercancel", endGesture);
            window.removeEventListener("blur", blur);
        };
    });
</script>

<div class="studio-canvas" class:moving={dragging === "move"} class:resizing={dragging === "resize"} bind:this={canvas}>
    <section class="studio-window" aria-label={title} style:left={frame ? `${frame.x}px` : "8px"}
             style:top={frame ? `${frame.y}px` : "8px"} style:width={frame ? `${frame.width}px` : "calc(100% - 16px)"}
             style:height={frame ? `${frame.height}px` : "calc(100% - 16px)"}>
        <header class="studio-window__bar">
            <button type="button" class="studio-window__move" aria-label="Move window" aria-describedby={`${uid}-help`}
                    title="Move window" onpointerdown={(event) => begin(event, "move")}
                    onkeydown={(event) => handleKeyboard(event, "move")}>
                <span class="md-icon" aria-hidden="true">drag_indicator</span>
                <span class="studio-window__title">{title}</span>
            </button>
            {#if toolbar}<div class="studio-window__tools">{@render toolbar()}</div>{/if}
        </header>
        <div class="studio-window__content">{@render children()}</div>
        <footer class="studio-window__footer">
            <button type="button" class="studio-window__resize" aria-label="Resize window" aria-describedby={`${uid}-help`}
                    title="Resize window" onpointerdown={(event) => begin(event, "resize")}
                    onkeydown={(event) => handleKeyboard(event, "resize")}>
                <span class="md-icon" aria-hidden="true">drag_handle</span>
            </button>
        </footer>
        <span class="studio-window__sr" id={`${uid}-help`}>Drag, or use the arrow keys. Hold Shift for larger steps.</span>
        <output class="studio-window__sr" aria-live="polite">{status}</output>
    </section>
</div>

<style>
.studio-canvas { position:absolute; inset:0; pointer-events:none; }
.studio-window {
    position:absolute; box-sizing:border-box; display:flex; flex-direction:column; pointer-events:auto;
    container:studio-window / size; isolation:isolate;
    background:var(--md-sys-color-surface-container);
    color:var(--md-sys-color-on-surface);
    border:1px solid var(--md-sys-color-outline-variant);
    border-radius:var(--md-sys-shape-corner-xl);
    box-shadow:var(--md-sys-elevation-shadow-3);
}
.studio-window__bar {
    position:relative; z-index:2; flex:0 0 var(--md-sys-space-700); min-height:var(--md-sys-space-700);
    display:flex; align-items:center; gap:var(--md-sys-space-100); padding-inline:var(--md-sys-space-200);
    background:var(--md-sys-color-surface-container-high); border-radius:var(--md-sys-shape-corner-xl) var(--md-sys-shape-corner-xl) 0 0;
}
.studio-window__tools { position:relative; flex:1; min-width:0; }
.studio-window__content { position:relative; flex:1; min-width:0; min-height:0; }
.studio-window__footer {
    display:flex; justify-content:flex-end; position:relative; flex:0 0 var(--md-sys-space-300);
    padding-inline:var(--md-sys-space-200); background:var(--md-sys-color-surface-container);
    border-radius:0 0 var(--md-sys-shape-corner-xl) var(--md-sys-shape-corner-xl);
}
.studio-window__move, .studio-window__resize {
    display:inline-flex; align-items:center; justify-content:center; flex:none;
    color:var(--md-sys-color-on-surface-variant); background:transparent; border:0;
    border-radius:var(--md-sys-shape-corner-full); touch-action:none; user-select:none;
    transition:background var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard),
               color var(--md-sys-motion-duration-short2) var(--md-sys-motion-easing-standard);
}
.studio-window__move {
    min-height:var(--md-sys-space-600); padding-inline:var(--md-sys-space-100);
    gap:var(--md-sys-space-50); cursor:grab; color:var(--md-sys-color-on-surface);
    font:var(--md-sys-typescale-title-md); letter-spacing:var(--md-sys-typescale-title-md-tracking);
}
.studio-window__resize { width:var(--md-sys-space-400); height:100%; padding:0; cursor:nwse-resize; }
.studio-window__resize .md-icon { transform:rotate(-45deg); --md-icon-size:16px; }
.studio-window__move:hover, .studio-window__resize:hover { background:color-mix(in srgb, currentColor 8%, transparent); }
.studio-window__move:active, .studio-window__resize:active { background:color-mix(in srgb, currentColor 10%, transparent); }
.studio-canvas.moving, .studio-canvas.moving .studio-window, .studio-canvas.moving .studio-window__move { pointer-events:auto; cursor:grabbing; }
.studio-canvas.resizing, .studio-canvas.resizing .studio-window { pointer-events:auto; cursor:nwse-resize; }
.studio-window__sr { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
@container studio-window (max-width: 470px) {
    .studio-window__title { display:none; }
    .studio-window__bar { padding-inline:var(--md-sys-space-100); }
}
@container studio-window (max-height: 340px) {
    .studio-window__bar { flex-basis:var(--md-sys-space-600); min-height:var(--md-sys-space-600); }
}
</style>
