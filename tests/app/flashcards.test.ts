import { describe, expect, test } from "vitest";
import alto from "../../data/instruments/ocarina-12-taiwanese.json";
import defaults from "../../data/settings/defaults.json";
import { flashcardSource, poolFor } from "../../src/app/flashcards";
import { upAndDown } from "../../src/core/drill";
import { loadInstrument } from "../../src/core/instrument";
import { type Pitch, parsePitch } from "../../src/core/pitch";
import { emptyScores } from "../../src/core/progress";
import { parseDefaults, type Settings } from "../../src/core/settings";

const instrument = loadInstrument(alto);
const base = parseDefaults(defaults, instrument);
const p = (name: string) => parsePitch(name) as Pitch;
const scores = () => emptyScores();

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
