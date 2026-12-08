export interface Metric {
    id: string;
    label: string;
    /** the value its readings move around */
    base: number;
    /** where its readings start in the wave, so no two widgets draw the same line */
    phase: number;
    /** whether a rise is good news */
    rising: "good" | "bad";
    format: (value: number) => string;
}

const whole = (value: number) => Math.round(value).toLocaleString("en-US");

/** Every widget the dashboard can show. */
export const METRICS: Metric[] = [
    {
        id: "revenue",
        label: "Revenue",
        base: 48200,
        phase: 0,
        rising: "good",
        format: (value) => `$${(value / 1000).toFixed(1)}k`,
    },
    {
        id: "visitors",
        label: "Visitors",
        base: 12480,
        phase: 3,
        rising: "good",
        format: whole,
    },
    {
        id: "errors",
        label: "Errors",
        base: 0.82,
        phase: 5,
        rising: "bad",
        format: (value) => `${value.toFixed(2)}%`,
    },
    {
        id: "latency",
        label: "Latency",
        base: 182,
        phase: 8,
        rising: "bad",
        format: (value) => `${whole(value)} ms`,
    },
    {
        id: "signups",
        label: "Signups",
        base: 312,
        phase: 2,
        rising: "good",
        format: whole,
    },
    {
        id: "conversion",
        label: "Conversion",
        base: 3.4,
        phase: 6,
        rising: "good",
        format: (value) => `${value.toFixed(1)}%`,
    },
];

/** The widgets on the dashboard when it opens. */
export const INITIAL = ["revenue", "visitors", "errors", "latency"];

/** How many readings a widget draws. */
const WINDOW = 8;

// A fixed wave instead of random numbers: the same refresh always shows the same reading.
const WAVE = [
    1, 1.08, 0.96, 1.15, 1.04, 1.22, 1.1, 0.92, 1.18, 1.3, 1.12, 1.26,
];

/** What the fake server answers on refresh number `refresh`: the metric's last readings. */
export function readings(metric: Metric, refresh: number): number[] {
    return Array.from({ length: WINDOW }, (_, index) => {
        const wave = WAVE[(metric.phase + refresh + index) % WAVE.length] ?? 1;
        return metric.base * wave;
    });
}
