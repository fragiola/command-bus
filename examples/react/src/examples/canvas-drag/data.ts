export type Tone = "orange" | "green" | "purple" | "blue";

export interface Note {
    id: string;
    text: string;
    tone: Tone;
    /** its top left corner on the board, in pixels */
    x: number;
    y: number;
}

/** The size of a note, in pixels. */
export const NOTE = { width: 144, height: 96 };

/** How far an arrow key moves a note, in pixels. */
export const STEP = 16;

export const NOTES: Note[] = [
    { id: "n1", text: "Ship the docs", tone: "orange", x: 24, y: 24 },
    { id: "n2", text: "Fix the drag jitter", tone: "green", x: 216, y: 48 },
    { id: "n3", text: "Call the designer", tone: "purple", x: 88, y: 168 },
    { id: "n4", text: "Plan the sprint", tone: "blue", x: 296, y: 184 },
];
