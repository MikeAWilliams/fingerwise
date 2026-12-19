import { describe, expect, test } from "vitest";
import alto from "../../data/instruments/ocarina-12-taiwanese.json";
import {
	buildPool,
	cardPool,
	type DrillCard,
	DrillError,
	drawCard,
	drawWeighted,
	fullRange,
	isScaleId,
	type RandomSource,
	SCALE_IDS,
	type ScaleId,
	scaleNotes,
	upAndDown,
	upAndDownCards,
} from "../../src/core/drill";
import drillSource from "../../src/core/drill/index.ts?raw";
import { loadInstrument } from "../../src/core/instrument";
import {
	formatPitch,
	isNatural,
	type Pitch,
	parsePitch,
} from "../../src/core/pitch";

const instrument = loadInstrument(alto);

function pitch(name: string): Pitch {
	const p = parsePitch(name);
	if (p === null) throw new Error(`bad pitch ${name}`);
	return p;
}

function names(pool: Pitch[]): string[] {
	return pool.map(formatPitch);
}

/** Returns `i / n` for `i` in `0..n-1`, one per call. */
function stepping(n: number): RandomSource {
	let i = 0;
	return () => (i++ % n) / n;
}

describe("buildPool (AC1)", () => {
	test("full range with sharps is all 21 pitches A3..F5", () => {
		const pool = buildPool(instrument, {
			...fullRange(instrument),
			includeSharps: true,
		});
		expect(pool).toHaveLength(21);
		expect(pool[0]).toBe(pitch("A3"));
		expect(pool[20]).toBe(pitch("F5"));
	});

	test("full range without sharps is exactly the 13 naturals", () => {
		const pool = buildPool(instrument, {
			...fullRange(instrument),
			includeSharps: false,
		});
		expect(names(pool)).toEqual([
			"A3",
			"B3",
			"C4",
			"D4",
			"E4",
			"F4",
			"G4",
			"A4",
			"B4",
			"C5",
			"D5",
			"E5",
			"F5",
		]);
	});

	test("a sub-range with and without sharps", () => {
		const range = { lowest: pitch("C4"), highest: pitch("E4") };
		expect(
			names(buildPool(instrument, { ...range, includeSharps: true })),
		).toEqual(["C4", "C♯4", "D4", "D♯4", "E4"]);
		expect(
			names(buildPool(instrument, { ...range, includeSharps: false })),
		).toEqual(["C4", "D4", "E4"]);
	});

	test("bounds outside the instrument or inverted throw DrillError", () => {
		const bad = [
			{ lowest: pitch("G3"), highest: pitch("C4") },
			{ lowest: pitch("C4"), highest: pitch("F♯5") },
			{ lowest: pitch("E4"), highest: pitch("C4") },
		];
		for (const range of bad) {
			expect(() =>
				buildPool(instrument, { ...range, includeSharps: true }),
			).toThrow(DrillError);
		}
	});

	test("an empty pool throws DrillError", () => {
		const p = pitch("C♯4");
		expect(() =>
			buildPool(instrument, { lowest: p, highest: p, includeSharps: false }),
		).toThrow(DrillError);
	});
});

const cards = (pitches: readonly Pitch[]): DrillCard[] => cardPool(pitches);

describe("cardPool (F22-S01 AC2, AC3)", () => {
	const all = buildPool(instrument, {
		...fullRange(instrument),
		includeSharps: true,
	});

	test("AC2: the full range has 29 cards over 21 pitches, a sharp and a flat per black key", () => {
		const pool = cardPool(all);
		expect(pool).toHaveLength(29);
		expect(new Set(pool.map((c) => c.pitch)).size).toBe(21);
		const black = all.filter((p) => !isNatural(p));
		expect(black).toHaveLength(8);
		for (const p of black) {
			expect(pool.filter((c) => c.pitch === p).map((c) => c.spelling)).toEqual([
				"sharps",
				"flats",
			]);
		}
	});

	test("AC3: naturals only gives one sharps-spelled card each", () => {
		const naturals = buildPool(instrument, {
			...fullRange(instrument),
			includeSharps: false,
		});
		const pool = cardPool(naturals);
		expect(pool).toHaveLength(naturals.length);
		expect(pool.every((c) => c.spelling === "sharps")).toBe(true);
	});
});

describe("drawCard", () => {
	const pool = cards(
		buildPool(instrument, { ...fullRange(instrument), includeSharps: true }),
	);

	test("every candidate is returned exactly once, with and without a previous", () => {
		for (const previous of [null, (pool[3] as DrillCard).pitch]) {
			const candidates = pool.filter((c) => c.pitch !== previous);
			const random = stepping(candidates.length);
			const drawn = candidates.map(() => drawCard(pool, previous, random));
			expect(drawn).toEqual(candidates);
		}
	});

	test("a random just below 1 stays in bounds", () => {
		expect(drawCard(pool, null, () => 0.9999999999999999)).toBe(
			pool[pool.length - 1],
		);
	});

	test("AC6: never repeats the previous pitch in either spelling", () => {
		for (const { pitch: previous } of pool) {
			for (let i = 0; i < 40; i++) {
				expect(drawCard(pool, previous, () => i / 40).pitch).not.toBe(previous);
			}
		}
	});

	test("a pool of two pitches alternates", () => {
		const two = cards([pitch("C4"), pitch("D4")]);
		expect(drawCard(two, pitch("C4"), () => 0.5).pitch).toBe(pitch("D4"));
		expect(drawCard(two, pitch("D4"), () => 0.5).pitch).toBe(pitch("C4"));
	});

	test("a pool of one pitch returns it again, even in two spellings", () => {
		const one = cards([pitch("C4")]);
		expect(drawCard(one, pitch("C4"), () => 0.5)).toBe(one[0]);
		expect(drawCard(one, null, () => 0.5)).toBe(one[0]);
		const sharpFlat = cards([pitch("C♯4")]);
		expect(sharpFlat).toHaveLength(2);
		expect(drawCard(sharpFlat, pitch("C♯4"), () => 0.9)).toBe(sharpFlat[1]);
	});

	test("an empty pool throws DrillError", () => {
		expect(() => drawCard([], null, () => 0)).toThrow(DrillError);
	});
});

describe("drawWeighted (F06-S01 AC6 to AC8)", () => {
	const pool = cards(
		buildPool(instrument, { ...fullRange(instrument), includeSharps: true }),
	);
	const one = (): number => 1;

	test("AC6: draws in proportion to weight under a stepping random", () => {
		const two = cards([pitch("C4"), pitch("D4")]);
		const weight = (p: Pitch): number => (p === pitch("C4") ? 1 : 3);
		const random = stepping(4000);
		const counts = new Map<Pitch, number>();
		for (let i = 0; i < 4000; i++) {
			const c = drawWeighted(two, null, weight, random);
			counts.set(c.pitch, (counts.get(c.pitch) ?? 0) + 1);
		}
		expect(counts.get(pitch("C4"))).toBe(1000);
		expect(counts.get(pitch("D4"))).toBe(3000);
	});

	test("AC6: every candidate is reachable and the previous pitch is never drawn", () => {
		const previous = (pool[3] as DrillCard).pitch;
		const weight = (p: Pitch): number => 1 + (p % 5);
		const seen = new Set<DrillCard>();
		for (let i = 0; i < 500; i++) {
			const drawn = drawWeighted(pool, previous, weight, () => i / 500);
			expect(drawn.pitch).not.toBe(previous);
			seen.add(drawn);
		}
		expect(seen.size).toBe(pool.filter((c) => c.pitch !== previous).length);
	});

	test("AC6: a random just below 1 gives the last candidate", () => {
		const weight = (p: Pitch): number => 1 + (p % 3);
		expect(drawWeighted(pool, null, weight, () => 0.9999999999999999)).toBe(
			pool[pool.length - 1],
		);
	});

	test("AC7: both cards of a black key are weighted alike", () => {
		const black = pitch("C♯4");
		const seen: Pitch[] = [];
		const weight = (p: Pitch): number => {
			seen.push(p);
			return p === black ? 2 : 1;
		};
		const two = cards([black, pitch("D4")]);
		const counts = { sharps: 0, flats: 0 };
		const random = stepping(3000);
		for (let i = 0; i < 3000; i++) {
			const c = drawWeighted(two, null, weight, random);
			if (c.pitch === black) counts[c.spelling]++;
		}
		expect(counts.sharps).toBe(counts.flats);
		expect(counts.sharps + counts.flats).toBe(2400);
		expect(seen).toContain(black);
	});

	test("a pool of one pitch returns a card, even as previous", () => {
		const single = cards([pitch("C4")]);
		expect(drawWeighted(single, pitch("C4"), one, () => 0.5)).toBe(single[0]);
		expect(drawWeighted(single, null, one, () => 0.5)).toBe(single[0]);
		const two = cards([pitch("C♯4")]);
		expect(drawWeighted(two, pitch("C♯4"), one, () => 0.5).pitch).toBe(
			pitch("C♯4"),
		);
	});

	test("an empty pool throws DrillError", () => {
		expect(() => drawWeighted([], null, one, () => 0)).toThrow(DrillError);
	});

	test("a weight that is not finite and positive throws DrillError", () => {
		for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
			expect(() =>
				drawWeighted(
					pool,
					null,
					() => bad,
					() => 0,
				),
			).toThrow(DrillError);
		}
	});

	test("equal weights match drawCard for any random value", () => {
		const randoms = [0, 0.001, 0.25, 0.5, 0.77, 0.9999999999999999];
		for (const previous of [null, (pool[3] as DrillCard).pitch]) {
			for (const r of randoms) {
				expect(
					drawWeighted(
						pool,
						previous,
						() => 0.4,
						() => r,
					),
				).toBe(drawCard(pool, previous, () => r));
			}
		}
	});
});

describe("upAndDownCards (F22-S02)", () => {
	const spelled = (cards: DrillCard[]) =>
		cards.map((c) => `${formatPitch(c.pitch)}:${c.spelling[0]}`);

	test("AC1: A4, A♯4, B4 gives A, A♯, B, B♭", () => {
		const turn = upAndDownCards([pitch("A4"), pitch("A♯4"), pitch("B4")]);
		expect(spelled(turn)).toEqual(["A4:s", "A♯4:s", "B4:s", "A♯4:f"]);
	});

	test("AC2: black keys at both ends are played once per turn, as sharps", () => {
		const turn = upAndDownCards([
			pitch("A♯3"),
			pitch("B3"),
			pitch("C4"),
			pitch("C♯4"),
		]);
		expect(spelled(turn)).toEqual([
			"A♯3:s",
			"B3:s",
			"C4:s",
			"C♯4:s",
			"C4:s",
			"B3:s",
		]);
		expect(turn.filter((c) => c.pitch === pitch("A♯3"))).toHaveLength(1);
		expect(turn.filter((c) => c.pitch === pitch("C♯4"))).toHaveLength(1);
	});

	test("AC3: naturals only equals upAndDown, every card sharps", () => {
		const pool = buildPool(instrument, {
			...fullRange(instrument),
			includeSharps: false,
		});
		const turn = upAndDownCards(pool);
		expect(turn.map((c) => c.pitch)).toEqual(upAndDown(pool));
		expect(turn.every((c) => c.spelling === "sharps")).toBe(true);
	});

	test("the full range has the pitches of upAndDown, flats only on the way down", () => {
		const pool = buildPool(instrument, {
			...fullRange(instrument),
			includeSharps: true,
		});
		const turn = upAndDownCards(pool);
		expect(turn.map((c) => c.pitch)).toEqual(upAndDown(pool));
		expect(
			turn.slice(0, pool.length).every((c) => c.spelling === "sharps"),
		).toBe(true);
		expect(
			turn
				.slice(pool.length)
				.every((c) => c.spelling === (isNatural(c.pitch) ? "sharps" : "flats")),
		).toBe(true);
	});

	test("one and two notes", () => {
		expect(upAndDownCards([pitch("C♯4")])).toEqual([
			{ pitch: pitch("C♯4"), spelling: "sharps" },
		]);
		expect(spelled(upAndDownCards([pitch("C4"), pitch("C♯4")]))).toEqual([
			"C4:s",
			"C♯4:s",
		]);
	});

	test("an empty list throws DrillError", () => {
		expect(() => upAndDownCards([])).toThrow(DrillError);
	});
});

describe("AC10: imports and randomness", () => {
	test("imports exactly ../pitch and ../instrument", () => {
		const specifiers = [...drillSource.matchAll(/from\s+["']([^"']+)["']/g)]
			.map((m) => m[1])
			.sort();
		expect(specifiers).toEqual(["../instrument", "../pitch"]);
		expect(drillSource).not.toContain("../song");
		expect(drillSource).not.toContain("../progress");
	});

	test("never calls Math.random", () => {
		expect(drillSource).not.toContain("Math.random");
	});
});

describe("upAndDown (F21-S01 AC3)", () => {
	const notes = (n: number) =>
		Array.from({ length: n }, (_, i) => (60 + i) as Pitch);

	test("1 note gives that note, 2 give both", () => {
		expect(upAndDown(notes(1))).toEqual([60]);
		expect(upAndDown(notes(2))).toEqual([60, 61]);
	});

	test("3 and 8 notes go up and back without repeating the ends", () => {
		expect(upAndDown(notes(3))).toEqual([60, 61, 62, 61]);
		expect(upAndDown(notes(8))).toEqual([
			60, 61, 62, 63, 64, 65, 66, 67, 66, 65, 64, 63, 62, 61,
		]);
	});

	test("the full pool, with and without sharps, plays each end once per turn", () => {
		for (const includeSharps of [true, false]) {
			const pool = buildPool(instrument, {
				lowest: instrument.lowest,
				highest: instrument.highest,
				includeSharps,
			});
			const turn = upAndDown(pool);
			expect(turn.length).toBe(pool.length * 2 - 2);
			expect(turn.filter((p) => p === pool[0])).toHaveLength(1);
			expect(turn.filter((p) => p === pool[pool.length - 1])).toHaveLength(1);
			expect(turn.slice(0, pool.length)).toEqual(pool);
			const twice = [...turn, ...turn];
			for (let i = 1; i < twice.length; i++)
				expect(twice[i]).not.toBe(twice[i - 1]);
		}
	});

	test("an empty list throws", () => {
		expect(() => upAndDown([])).toThrow(DrillError);
	});
});

describe("scales (F21-S02)", () => {
	const SCALES: [ScaleId, string[]][] = [
		["c-major", ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"]],
		["a-minor", ["A3", "B3", "C4", "D4", "E4", "F4", "G4", "A4"]],
		["f-major", ["F4", "G4", "A4", "A♯4", "C5", "D5", "E5", "F5"]],
		["d-minor", ["D4", "E4", "F4", "G4", "A4", "A♯4", "C5", "D5"]],
		["d-major", ["D4", "E4", "F♯4", "G4", "A4", "B4", "C♯5", "D5"]],
		["e-minor", ["E4", "F♯4", "G4", "A4", "B4", "C5", "D5", "E5"]],
	];

	test("the list is in order and isScaleId knows it (AC2)", () => {
		expect(SCALE_IDS).toEqual(SCALES.map(([id]) => id));
		for (const id of SCALE_IDS) expect(isScaleId(id)).toBe(true);
		for (const bad of ["G major", "", null, 1])
			expect(isScaleId(bad)).toBe(false);
	});

	test.each(SCALES)(
		"%s has the exact notes, root to root (AC2, AC3)",
		(id, expected) => {
			expect(names(scaleNotes(id))).toEqual(expected);
		},
	);

	test("every note lies inside the instrument's range", () => {
		for (const id of SCALE_IDS) {
			for (const p of scaleNotes(id)) {
				expect(p).toBeGreaterThanOrEqual(instrument.lowest);
				expect(p).toBeLessThanOrEqual(instrument.highest);
			}
		}
	});
});
