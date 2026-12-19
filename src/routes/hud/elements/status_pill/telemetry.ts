export const DEFAULT_METRICS = ["Ping", "Speed", "FPS"] as const;
export const METRICS = [
    ...DEFAULT_METRICS, "Coordinates", "Altitude", "Direction", "Health", "Hunger", "Armor", "XP Level", "Local Time",
] as const;
export type Metric = (typeof METRICS)[number];

const PLAYER_EXPIRY = 2500;
const FPS_EXPIRY = 4000;

export type Measurement = number | string | undefined;
export type Measurements = Record<Metric, Measurement>;
export const NO_MEASUREMENTS: Measurements = {
    Ping: undefined, Speed: undefined, FPS: undefined, Coordinates: undefined, Altitude: undefined,
    Direction: undefined, Health: undefined, Hunger: undefined, Armor: undefined, "XP Level": undefined,
    "Local Time": undefined,
};

type PlayerMeasurements = Omit<Measurements, "FPS" | "Local Time">;
type Vector = {x?: unknown; y?: unknown; z?: unknown};
const clock = new Intl.DateTimeFormat("en-GB", {hour: "2-digit", minute: "2-digit", hourCycle: "h23"});
const directions = ["S", "SW", "W", "NW", "N", "NE", "E", "SE"] as const;

function finite(value: unknown): number | undefined {
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function nonnegative(value: unknown): number | undefined {
    const n = finite(value);
    return n !== undefined && n >= 0 ? n : undefined;
}

function natural(value: unknown): number | undefined {
    const n = nonnegative(value);
    return n === undefined ? undefined : Math.floor(n);
}

function block(value: unknown): number | undefined {
    const n = finite(value);
    if (n === undefined) return undefined;
    const floor = Math.floor(n);
    return Number.isSafeInteger(floor) ? floor : undefined;
}

function ratio(value: unknown, maximum: unknown): Measurement {
    const current = nonnegative(value);
    const total = nonnegative(maximum);
    if (current === undefined) return undefined;
    // Keep fractional health useful in one glance without changing the engine's unit.
    const short = (n: number) => Number(n.toFixed(1)).toString();
    return total !== undefined && total > 0 ? `${short(current)}/${short(total)}` : current;
}

export function selectedMetrics(value: unknown): readonly Metric[] {
    return Array.isArray(value) ? METRICS.filter(metric => value.includes(metric)) : DEFAULT_METRICS;
}

export function readPlayer(data: unknown, now: number): {values: PlayerMeasurements; at: number} {
    const player = data as {
        ping?: unknown; velocity?: Vector; blockPosition?: Vector; position?: Vector; yaw?: unknown;
        health?: unknown; maxHealth?: unknown; food?: unknown; armor?: unknown; experienceLevel?: unknown;
    } | null;
    const ping = nonnegative(player?.ping);
    const vx = finite(player?.velocity?.x);
    const vz = finite(player?.velocity?.z);
    // Vec3 has the host's explicit x/y/z adapter. Block coordinates are only a
    // fallback because the declared BlockPos is a Vec3i subtype.
    const x = block(player?.position?.x) ?? block(player?.blockPosition?.x);
    const y = block(player?.position?.y) ?? block(player?.blockPosition?.y);
    const z = block(player?.position?.z) ?? block(player?.blockPosition?.z);
    const yaw = finite(player?.yaw);
    // The host returns zero when no player-list latency is available. The game's
    // horizontal velocity is in blocks/tick; the display uses the nominal 20 Hz.
    const speed = vx === undefined || vz === undefined ? undefined : finite(Math.hypot(vx, vz) * 20);
    const orientation = yaw === undefined ? undefined : directions[Math.round(((yaw % 360 + 360) % 360) / 45) % 8];
    return {at: now, values: {
        Ping: ping !== undefined && ping > 0 ? Math.round(ping) : undefined,
        Speed: speed,
        Coordinates: x === undefined || y === undefined || z === undefined ? undefined : `${x} · ${y} · ${z}`,
        Altitude: y,
        Direction: orientation,
        Health: ratio(player?.health, player?.maxHealth),
        Hunger: ratio(player?.food, 20),
        Armor: ratio(player?.armor, 20),
        "XP Level": natural(player?.experienceLevel),
    }};
}

export function readFps(value: unknown, now: number) {
    const fps = finite(value);
    return {value: fps !== undefined && fps > 0 ? Math.round(fps) : undefined, at: now};
}

export function localTime(date: Date): string | undefined {
    return Number.isFinite(date.getTime()) ? clock.format(date) : undefined;
}

export function currentMeasurements(
    player: ReturnType<typeof readPlayer> | undefined,
    fps: ReturnType<typeof readFps> | undefined,
    now: number,
    clockValue?: string,
): Measurements {
    const recentPlayer = player && now - player.at <= PLAYER_EXPIRY ? player : undefined;
    const recentFps = fps && now - fps.at <= FPS_EXPIRY ? fps : undefined;
    return {...NO_MEASUREMENTS, ...recentPlayer?.values, FPS: recentFps?.value, "Local Time": clockValue};
}

export function displayValue(metric: Metric, value: NonNullable<Measurement>): string {
    if (typeof value === "string") return value;
    return metric === "Speed" && value < 1000 ? value.toFixed(1) : Math.round(value).toLocaleString("en-US", {useGrouping: false});
}
