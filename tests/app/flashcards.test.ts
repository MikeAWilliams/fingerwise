import { describe, expect, test } from "vitest";
import alto from "../../data/instruments/ocarina-12-taiwanese.json";
import defaults from "../../data/settings/defaults.json";
import {
	flashcardSource,
	flashcardStaff,
	poolFor,
	SCALE_KEYS,
} from "../../src/app/flashcards";
import {
	type DrillCard,
	SCALE_IDS,
	scaleNotes,
	upAndDown,
} from "../../src/core/drill";
import { loadInstrument } from "../../src/core/instrument";
import { isNatural, type Pitch, parsePitch } from "../../src/core/pitch";
import { emptyScores } from "../../src/core/progress";
import { parseDefaults, type Settings } from "../../src/core/settings";
import { noteLayout, type StaffOptions } from "../../src/render/staff";

const instrument = loadInstrument(alto);
const base = parseDefaults(defaults, instrument);
const p = (name: string) => parsePitch(name) as Pitch;
const scores = () => emptyScores();
const SCALE_SPELLING = {
	"c-major": "sharps",
	"a-minor": "sharps",
	"f-major": "flats",
	"d-minor": "flats",
	"d-major": "sharps",
	"e-minor": "sharps",
} as const;
const STAFF: StaffOptions = {
	clef: instrument.defaultClef,
	accidentals: "sharps",
	keySignature: "C",
	lowest: instrument.lowest,
	highest: instrument.highest,
};

function dealCards(
	settings: Settings,
	count: number,
	random = () => 0,
): DrillCard[] {
	const next = flashcardSource(settings, instrument, scores, random);
	const out: DrillCard[] = [];
	let previous: Pitch | null = null;
	for (let i = 0; i < count; i++) {
		const card = next(previous);
		previous = card.pitch;
		out.push(card);
	}
	return out;
}

function deal(settings: Settings, count: number, random = () => 0): Pitch[] {
	return dealCards(settings, count, random).map((c) => c.pitch);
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
			const staff = flashcardStaff(
				{ ...base, order: "scale", scale },
				STAFF,
				SCALE_SPELLING[scale],
			);
			for (const note of scaleNotes(scale)) {
				expect(noteLayout(note, staff).accidental).toBeNull();
			}
		}
	});

	test("flashcardStaff is base itself unless Scale or the spelling differs", () => {
		expect(flashcardStaff({ ...base, order: "random" }, STAFF, "sharps")).toBe(
			STAFF,
		);
		expect(
			flashcardStaff(
				{ ...base, order: "up-down", scale: "d-major" },
				STAFF,
				"sharps",
			),
		).toBe(STAFF);
		expect(
			flashcardStaff(
				{ ...base, order: "scale", scale: "d-major" },
				STAFF,
				"sharps",
			).keySignature,
		).toBe("D");
	});

	test("every scale's notes and spellings are as before (AC8)", () => {
		for (const scale of SCALE_IDS) {
			const s: Settings = { ...base, order: "scale", scale };
			const turn = upAndDown(scaleNotes(scale));
			const cards = dealCards(s, turn.length);
			expect(cards.map((c) => c.pitch)).toEqual(turn);
			for (const c of cards) expect(c.spelling).toBe(SCALE_SPELLING[scale]);
		}
	});
});

describe("flat cards (F22-S01)", () => {
	test("Random over the full range deals both spellings of black keys (AC2)", () => {
		const s: Settings = { ...base, order: "random" };
		let i = 0;
		const cards = dealCards(s, 400, () => ((i++ * 7) % 101) / 101);
		const black = cards.filter((c) => !isNatural(c.pitch));
		expect(black.some((c) => c.spelling === "sharps")).toBe(true);
		expect(black.some((c) => c.spelling === "flats")).toBe(true);
		for (const c of cards.filter((c) => isNatural(c.pitch))) {
			expect(c.spelling).toBe("sharps");
		}
		for (let k = 1; k < cards.length; k++) {
			expect((cards[k] as DrillCard).pitch).not.toBe(
				(cards[k - 1] as DrillCard).pitch,
			);
		}
	});

	test("with the box unticked only naturals are dealt (AC3)", () => {
		const s: Settings = { ...base, order: "random", includeSharps: false };
		let i = 0;
		const cards = dealCards(s, 100, () => ((i++ * 7) % 101) / 101);
		expect(cards.every((c) => isNatural(c.pitch))).toBe(true);
	});

	test("Up and down climbs in sharps and comes down in flats, two turns (F22-S02 AC1, AC2)", () => {
		const s: Settings = {
			...base,
			order: "up-down",
			lowest: p("A4"),
			highest: p("B4"),
		};
		const cards = dealCards(s, 8).map((c) => `${c.pitch}:${c.spelling}`);
		const turn = [
			`${p("A4")}:sharps`,
			`${p("A♯4")}:sharps`,
			`${p("B4")}:sharps`,
			`${p("A♯4")}:flats`,
		];
		expect(cards).toEqual([...turn, ...turn]);
	});

	test("Up and down with the box unticked is naturals, all sharps (F22-S02 AC3)", () => {
		const s: Settings = {
			...base,
			order: "up-down",
			lowest: p("A4"),
			highest: p("C5"),
			includeSharps: false,
		};
		const turn = [p("A4"), p("B4"), p("C5"), p("B4")];
		expect(dealCards(s, 8)).toEqual(
			[...turn, ...turn].map((pitch) => ({ pitch, spelling: "sharps" })),
		);
	});

	test("flashcardStaff for a flat card outside Scale has flats and key C (AC4)", () => {
		const staff = flashcardStaff({ ...base, order: "random" }, STAFF, "flats");
		expect(staff.accidentals).toBe("flats");
		expect(staff.keySignature).toBe("C");
		expect(staff).not.toBe(STAFF);
	});
});
