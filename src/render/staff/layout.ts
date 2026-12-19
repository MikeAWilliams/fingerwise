import { Accidental, Dot, Stave, StaveNote } from "vexflow/bravura";
import type { ClefName } from "../../core/instrument";
import {
	formatPitch,
	type Pitch,
	type Spelling,
	spellPitch,
} from "../../core/pitch";

/** VexFlow key spec names: C, the sharp keys and F, the one flat key (F21-S03). */
export type KeySignature = "C" | "G" | "D" | "A" | "E" | "B" | "F#" | "F";

/** The letters each key sharps. */
const SHARPED_LETTERS: Record<KeySignature, readonly string[]> = {
	C: [],
	G: ["f"],
	D: ["f", "c"],
	A: ["f", "c", "g"],
	E: ["f", "c", "g", "d"],
	B: ["f", "c", "g", "d", "a"],
	"F#": ["f", "c", "g", "d", "a", "e"],
	F: [],
};

/** The letters each key flats. */
const FLATTED_LETTERS: Record<KeySignature, readonly string[]> = {
	C: [],
	G: [],
	D: [],
	A: [],
	E: [],
	B: [],
	"F#": [],
	F: ["b"],
};

export interface StaffOptions {
	clef: ClefName;
	/** How black keys are named; the sign on a note follows from it and the key. */
	accidentals: Spelling;
	keySignature: KeySignature;
	lowest: Pitch;
	highest: Pitch;
}

export interface NoteLayout {
	key: string;
	accidental: "#" | "b" | "n" | null;
	clef: "treble" | "bass";
	annotation: "8vb" | undefined;
	keySignature: KeySignature;
}

export class StaffRangeError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "StaffRangeError";
	}
}

const NAME_PATTERN = /^([A-G])([♯♭]?)([0-9])$/;

/** Where `pitch` sits on the staff described by `options`. Throws `StaffRangeError` outside its range. */
export function noteLayout(pitch: Pitch, options: StaffOptions): NoteLayout {
	const name = formatPitch(pitch);
	if (pitch < options.lowest || pitch > options.highest) {
		throw new StaffRangeError(
			`${name} is outside the staff range ${formatPitch(options.lowest)}..${formatPitch(options.highest)}`,
		);
	}
	const match = NAME_PATTERN.exec(
		spellPitch(pitch, options.accidentals),
	) as RegExpExecArray;
	const letter = (match[1] as string).toLowerCase();
	const sign = match[2] === "♯" ? "#" : match[2] === "♭" ? "b" : "";
	const octave = Number(match[3]);
	const { keySignature } = options;
	// Only what differs from the key signature is drawn on the note: the note's own sign
	// when the key gives its letter another, "n" for a plain letter the key alters.
	const keySign = SHARPED_LETTERS[keySignature].includes(letter)
		? "#"
		: FLATTED_LETTERS[keySignature].includes(letter)
			? "b"
			: "";
	const accidental =
		sign === keySign ? null : sign === "" ? "n" : (sign as "#" | "b");

	if (options.clef === "treble-8vb") {
		return {
			key: `${letter}${sign}/${octave + 1}`,
			accidental,
			clef: "treble",
			annotation: "8vb",
			keySignature,
		};
	}
	return {
		key: `${letter}${sign}/${octave}`,
		accidental,
		clef: options.clef,
		annotation: undefined,
		keySignature,
	};
}

/** VexFlow durations by length in quarter-note beats, longest first. */
const DURATIONS: readonly [beats: number, duration: string][] = [
	[6, "wd"],
	[4, "w"],
	[3, "hd"],
	[2, "h"],
	[1.5, "qd"],
	[1, "q"],
	[0.75, "8d"],
	[0.5, "8"],
	[0.375, "16d"],
	[0.25, "16"],
	[0.125, "32"],
];

/**
 * The VexFlow duration for a note `beats` quarter notes long. A length no single
 * note can show (a tie or a tuplet) gets the longest that fits, or a 32nd.
 */
export function noteDuration(beats: number): string {
	const fit = DURATIONS.find(([b]) => b <= beats + 1e-9);
	return fit ? fit[1] : "32";
}

/** A note `beats` quarter notes long (a whole note by default), with the layout's accidental. */
export function buildNote(layout: NoteLayout, beats = 4): StaveNote {
	const duration = noteDuration(beats);
	const note = new StaveNote({
		keys: [layout.key],
		duration,
		clef: layout.clef,
	});
	if (layout.accidental) note.addModifier(new Accidental(layout.accidental));
	if (duration.endsWith("d")) Dot.buildAndAttach([note], { all: true });
	return note;
}

/** A stave with the layout's clef and, unless the key is C, its key signature. */
export function buildStave(
	layout: NoteLayout,
	x: number,
	y: number,
	width: number,
): Stave {
	const stave = new Stave(x, y, width);
	stave.addClef(layout.clef, "default", layout.annotation);
	if (layout.keySignature !== "C") stave.addKeySignature(layout.keySignature);
	return stave;
}

/** Number of ledger lines the note needs (staff lines are 1 = bottom to 5 = top). */
export function ledgerLines(note: StaveNote): number {
	const line = (note.getKeyProps()[0] as { line: number }).line;
	if (line < 1) return Math.floor(1 - line);
	if (line > 5) return Math.floor(line - 5);
	return 0;
}
