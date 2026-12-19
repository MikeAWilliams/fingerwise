import { Accidental, Clef, KeySignature, type Stave } from "vexflow/bravura";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import type { ClefName } from "../../src/core/instrument";
import {
	isNatural,
	type Pitch,
	parsePitch,
	pitchesInRange,
} from "../../src/core/pitch";
import {
	buildNote,
	buildStave,
	type KeySignature as KeyName,
	noteLayout,
	type StaffOptions,
} from "../../src/render/staff/layout";

// Notes are built without a rendering context, so VexFlow warns that it cannot
// measure text. The tests only read the note model; drop that one message.
beforeAll(() => {
	const warn = console.warn.bind(console);
	vi.spyOn(console, "warn").mockImplementation((...args: unknown[]) => {
		if (String(args[0]).includes("No context for txtCanvas")) return;
		warn(...args);
	});
});
afterAll(() => vi.restoreAllMocks());

function p(name: string): Pitch {
	const pitch = parsePitch(name);
	if (pitch === null) throw new Error(`bad pitch ${name}`);
	return pitch;
}

const CLEFS: ClefName[] = ["treble", "treble-8vb", "bass"];

function inC(clef: ClefName): StaffOptions {
	return {
		clef,
		accidentals: "sharps",
		keySignature: "C",
		lowest: p("A3"),
		highest: p("F5"),
	};
}

/** Key specs of the stave's key signature modifiers (built without a rendering context). */
function keySpecs(stave: Stave): string[] {
	return stave
		.getModifiers(undefined, KeySignature.CATEGORY)
		.map((m) => (m as unknown as { keySpec: string }).keySpec);
}

function accidentalMods(pitch: Pitch, opts: StaffOptions): string[] {
	return buildNote(noteLayout(pitch, opts))
		.getModifiersByType(Accidental.CATEGORY)
		.map((m) => (m as Accidental).type);
}

describe("C major is unchanged (AC7)", () => {
	test.each(CLEFS)("%s: sharps get one #, naturals none", (clef) => {
		const opts = inC(clef);
		for (const pitch of pitchesInRange(opts.lowest, opts.highest)) {
			const expected = isNatural(pitch) ? [] : ["#"];
			expect(noteLayout(pitch, opts).accidental).toBe(
				isNatural(pitch) ? null : "#",
			);
			expect(accidentalMods(pitch, opts)).toEqual(expected);
		}
	});

	test.each(CLEFS)("%s: the stave has only the clef", (clef) => {
		const stave = buildStave(noteLayout(p("C4"), inC(clef)), 0, 0, 200);
		expect(keySpecs(stave)).toEqual([]);
		expect(stave.getModifiers(undefined, Clef.CATEGORY)).toHaveLength(1);
	});
});

describe("key signature on the stave (AC5)", () => {
	test("C draws no signature", () => {
		const stave = buildStave(noteLayout(p("C4"), inC("treble")), 0, 0, 200);
		expect(keySpecs(stave)).toEqual([]);
	});

	test.each(["G", "D"] as KeyName[])("%s draws its signature", (key) => {
		const opts = { ...inC("treble"), keySignature: key };
		const stave = buildStave(noteLayout(p("C4"), opts), 0, 0, 200);
		expect(keySpecs(stave)).toEqual([key]);
	});
});

describe("accidentals follow the key (AC5)", () => {
	const cases: [KeyName, string, "#" | "n" | null][] = [
		["G", "F♯4", null],
		["G", "F4", "n"],
		["G", "C♯5", "#"],
		["G", "C5", null],
		["D", "C♯5", null],
		["D", "C5", "n"],
		["C", "F♯4", "#"],
	];
	test.each(cases)("in %s, %s gets %s", (key, name, accidental) => {
		const opts = { ...inC("treble"), keySignature: key };
		expect(noteLayout(p(name), opts).accidental).toBe(accidental);
		expect(accidentalMods(p(name), opts)).toEqual(
			accidental ? [accidental] : [],
		);
	});
});

describe("F major with flats (F21-S03)", () => {
	const inF: StaffOptions = {
		...inC("treble"),
		accidentals: "flats",
		keySignature: "F",
	};

	test("B♭4 sits on the B line with no sign (AC2)", () => {
		const layout = noteLayout(p("A♯4"), inF);
		expect(layout.key).toBe("bb/4");
		expect(layout.accidental).toBeNull();
		expect(accidentalMods(p("A♯4"), inF)).toEqual([]);
	});

	test("B natural gets a natural, E♭ a flat (AC2)", () => {
		expect(noteLayout(p("B4"), inF).accidental).toBe("n");
		expect(noteLayout(p("D♯4"), inF).accidental).toBe("b");
		expect(accidentalMods(p("D♯4"), inF)).toEqual(["b"]);
	});

	test("the stave has the F signature", () => {
		const layout = noteLayout(p("F4"), inF);
		expect(keySpecs(buildStave(layout, 0, 0, 200))).toEqual(["F"]);
	});

	test("the sharp keys and C draw as before (AC6)", () => {
		expect(
			noteLayout(p("F♯4"), { ...inC("treble"), keySignature: "G" }).accidental,
		).toBeNull();
		expect(noteLayout(p("F♯4"), inC("treble")).accidental).toBe("#");
		expect(
			noteLayout(p("F4"), { ...inC("treble"), keySignature: "G" }).accidental,
		).toBe("n");
	});
});
