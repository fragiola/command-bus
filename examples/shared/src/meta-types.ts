// From Flow (fragiola/flow, examples/shared/src/meta-types.ts), same author and licence.
// The shape of an example's metadata (src/meta/<id>.ts, shared by every framework). Site-internal:
// examples never import this from their code, only their metadata does. The fields map onto an
// entry of the site export's manifest.json (scripts/manifest.ts).
//
// The gallery groups examples by level (the site export contract's word): the first commands, whole
// apps behind one `actions` object, what happens when calls overlap, and updates that must be
// instant. `examples.json` lists LEVELS as its
// `levels`, and each manifest entry's `level` is its level's id.

/** The gallery's groups, in the order the sidebar lists them. */
export const LEVELS = ["basics", "apps", "concurrency", "performance"] as const;

export type Level = (typeof LEVELS)[number];

export const LEVEL_TITLES: Record<Level, string> = {
    basics: "Basics",
    apps: "Whole apps",
    concurrency: "Concurrency",
    performance: "High-frequency updates",
};

export interface ExampleMeta {
    /** the example's name in the sidebar and the page title */
    title: string;
    /** one or two sentences: what it shows */
    description: string;
    /** its group in the gallery */
    level: Level;
    /** position inside its level, ascending */
    order: number;
    /** the APIs and techniques it shows, as short tags */
    features: string[];
    /** the docs page it belongs to, e.g. "/docs/guides/persistence" */
    docs?: string;
    /**
     * How the site sizes its frame. `"fill"` (the default): the example fills a frame
     * of `height`. `"flow"`: the frame grows with the content, `height` is its floor.
     */
    layout?: ExampleLayout;
    /** the frame height in pixels (default: {@link DEFAULT_HEIGHT} for its level) */
    height?: number;
}

export const LAYOUTS = ["fill", "flow"] as const;

export type ExampleLayout = (typeof LAYOUTS)[number];

/** The frame height of an example that names none. */
export const DEFAULT_HEIGHT: Record<Level, number> = {
    basics: 360,
    apps: 600,
    concurrency: 520,
    performance: 420,
};
