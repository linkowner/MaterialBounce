export type CatalogueKind = "themes" | "configs";

export type CatalogueLabel = Readonly<{
    id: number;
    name: string;
    secondary?: string;
    installed?: boolean;
    current?: boolean;
}>;
export type CataloguePage = Readonly<{ current: number; pages: number; items: readonly CatalogueLabel[] }>;

const API_PATH = Object.freeze({
    themes: "/api/v1/client/marketplace/items",
    configs: "/api/v1/client/marketplace/configs",
});

function record(value: unknown): Record<string, unknown> | undefined {
    return value !== null && typeof value === "object" && !Array.isArray(value)
        ? value as Record<string, unknown> : undefined;
}

function number(value: unknown): number | undefined {
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

function label(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    return value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, "").trim().slice(0, 180) || undefined;
}

function decode(kind: CatalogueKind, payload: unknown): CataloguePage {
    const body = record(payload);
    const pagination = record(body?.pagination);
    const current = number(pagination?.current);
    const pages = number(pagination?.pages);
    if (!Array.isArray(body?.items) || current === undefined || pages === undefined) {
        throw new Error("Unrecognized marketplace response");
    }
    const items: CatalogueLabel[] = [];
    const seen = new Set<number>();
    for (const raw of body.items.slice(0, 20)) {
        const item = record(raw);
        if (!item || (kind === "themes" && item.type !== "Theme")) continue;
        const id = number(item.id);
        const name = label(item.name);
        if (id === undefined || !name || seen.has(id)) continue;
        seen.add(id);
        const secondary = kind === "themes" ? label(item.author) : label(item.address)?.split("/")[0];
        items.push({
            id,
            name,
            secondary,
            ...(kind === "themes" ? { installed: !!record(item.installed), current: item.inUse === true } : {}),
        });
    }
    return { current: Math.max(1, current), pages, items };
}

/** The theme uses only the official local listing route for the pane the user selected. */
export async function listCatalogue(kind: CatalogueKind, page: number, signal: AbortSignal): Promise<CataloguePage> {
    const boundedPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
    const url = new URL(API_PATH[kind], window.location.origin);
    url.searchParams.set("page", String(boundedPage));
    if (kind === "themes") url.searchParams.set("type", "Theme");
    const result = await fetch(url, { method: "GET", signal, redirect: "error", credentials: "same-origin", cache: "no-store" });
    if (!result.ok) throw new Error("Marketplace list unavailable");
    return decode(kind, await result.json());
}
