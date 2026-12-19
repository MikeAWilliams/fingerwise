import { describe, expect, test } from "vitest";
import alto from "../../data/instruments/ocarina-12-taiwanese.json";
import defaults from "../../data/settings/defaults.json";
import {
	flashcardSource,
	flashcardStaff,
	poolFor,
	SCALE_KEYS,
} from "../../src/app/flashcards";
import { SCALE_IDS, scaleNotes, upAndDown } from "../../src/core/drill";
import { loadInstrument } from "../../src/core/instrument";
import { type Pitch, parsePitch } from "../../src/core/pitch";
import { emptyScores } from "../../src/core/progress";
import { parseDefaults, type Settings } from "../../src/core/settings";
import { noteLayout, type StaffOptions } from "../../src/render/staff";

const instrument = loadInstrument(alto);
const base = parseDefaults(defaults, instrument);
const p = (name: string) => parsePitch(name) as Pitch;
const scores = () => emptyScores();
const STAFF: StaffOptions = {
	clef: instrument.defaultClef,
	accidentals: "sharps",
	keySignature: "C",
	lowest: instrument.lowest,
	highest: instrument.highest,
};

function deal(settings: Settings, count: number, random = () => 0): Pitch[] {
	const next = flashcardSource(settings, instrument, scores, random);
	const out: Pitch[] = [];
	let previous: Pitch | null = null;
	for (let i = 0; i < count; i++) {
		previous = next(previous);
		out.push(previous);
	}
	return out;
}

describe("poolFor", () => {
	test("follows the range and Include sharps", () => {
		expect(
			poolFor({ ...base, lowest: p("C4"), highest: p("E4") }, instrument),
		).toEqual([p("C4"), p("C♯4"), p("D4"), p("D♯4"), p("E4")]);
		expect(
			poolFor(
				{ ...base, lowest: p("C4"), highest: p("E4"), includeSharps: false },
				instrument,
			),
		).toEqual([p("C4"), p("D4"), p("E4")]);
	});
});

describe("flashcardSource (F21-S01)", () => {
	test("Up and down runs the pool up and back from the lowest note (AC3, AC6)", () => {
		const s: Settings = { ...base, order: "up-down" };
		const turn = upAndDown(poolFor(s, instrument));
		expect(deal(s, turn.length * 2)).toEqual([...turn, ...turn]);
		expect(deal(s, 1)).toEqual([s.lowest]);
	});

	test("a narrowed range and sharps off narrow the run (AC4)", () => {
		const s: Settings = {
			...base,
			order: "up-down",
			lowest: p("C4"),
			highest: p("E4"),
			includeSharps: false,
		};
		expect(deal(s, 6)).toEqual([
			p("C4"),
			p("D4"),
			p("E4"),
			p("D4"),
			p("C4"),
			p("D4"),
		]);
	});

	test("Random draws from the pool at random, never the same twice", () => {
		const s: Settings = { ...base, order: "random" };
		const pool = poolFor(s, instrument);
		let i = 0;
		const cards = deal(s, 20, () => ((i++ * 7) % 13) / 13);
		for (const c of cards) expect(pool).toContain(c);
		for (let k = 1; k < cards.length; k++)
			expect(cards[k]).not.toBe(cards[k - 1]);
	});

	test("Random with smart sampling on and judging on draws by need (AC2)", () => {
		const s: Settings = {
			...base,
			order: "random",
			smartSampling: true,
			judgeEnabled: true,
		};
		const pool = poolFor(s, instrument);
		expect(deal(s, 5).every((c) => pool.includes(c))).toBe(true);
	});

	test("Up and down ignores smart sampling and the random draw (AC7)", () => {
		const s: Settings = {
			...base,
			order: "up-down",
			smartSampling: true,
			judgeEnabled: true,
		};
		const turn = upAndDown(poolFor(s, instrument));
		expect(deal(s, turn.length, () => 0.99)).toEqual(turn);
	});
});

describe("scale order (F21-S02)", () => {
	test("Scale deals the scale up and back from its root, never touching the pool (AC3, AC5, AC7)", () => {
		const s: Settings = {
			...base,
			order: "scale",
			scale: "d-major",
			lowest: p("C4"),
			highest: p("E4"),
			includeSharps: false,
		};
		const turn = upAndDown(scaleNotes("d-major"));
		expect(deal(s, turn.length * 2)).toEqual([...turn, ...turn]);
		expect(deal(s, 1)).toEqual([p("D4")]);
	});

	test("each scale's key signature (AC4)", () => {
		expect(SCALE_KEYS).toEqual({
			"c-major": "C",
			"a-minor": "C",
			"f-major": "F",
			"d-minor": "F",
			"d-major": "D",
			"e-minor": "G",
		});
	});

	test("no note of any scale needs a sign of its own in its key (AC4)", () => {
		for (const scale of SCALE_IDS) {
			const staff = flashcardStaff({ ...base, order: "scale", scale }, STAFF);
			for (const note of scaleNotes(scale)) {
				expect(noteLayout(note, staff).accidental).toBeNull();
			}
		}
	});

	test("flashcardStaff is base itself unless the order is Scale", () => {
		expect(flashcardStaff({ ...base, order: "random" }, STAFF)).toBe(STAFF);
		expect(
			flashcardStaff({ ...base, order: "up-down", scale: "d-major" }, STAFF),
		).toBe(STAFF);
		expect(
			flashcardStaff({ ...base, order: "scale", scale: "d-major" }, STAFF)
				.keySignature,
		).toBe("D");
	});
});
