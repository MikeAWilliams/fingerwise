import type { Instrument } from "../instrument";
import {
	isNatural,
	type Pitch,
	parsePitch,
	pitchesInRange,
	type Spelling,
} from "../pitch";

/** Returns a value in [0, 1). Always injected by the caller. */
export type RandomSource = () => number;

export class DrillError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "DrillError";
	}
}

export interface PoolOptions {
	lowest: Pitch;
	highest: Pitch;
	includeSharps: boolean;
}

/** The instrument's written range. */
export function fullRange(instrument: Instrument): {
	lowest: Pitch;
	highest: Pitch;
} {
	return { lowest: instrument.lowest, highest: instrument.highest };
}

/** Every pitch the drill may draw, ascending. Throws `DrillError` for a bad range or an empty pool. */
export function buildPool(
	instrument: Instrument,
	options: PoolOptions,
): Pitch[] {
	const { lowest, highest, includeSharps } = options;
	if (lowest > highest) {
		throw new DrillError("lowest must not be above highest");
	}
	if (
		lowest < instrument.lowest ||
		lowest > instrument.highest ||
		highest < instrument.lowest ||
		highest > instrument.highest
	) {
		throw new DrillError(
			"range must lie within the instrument's written range",
		);
	}
	const pool = pitchesInRange(lowest, highest).filter(
		(p) => includeSharps || isNatural(p),
	);
	if (pool.length === 0) throw new DrillError("the pool is empty");
	return pool;
}

/** A card the drill may deal: a pitch and the spelling it is written in. */
export interface DrillCard {
	pitch: Pitch;
	spelling: Spelling;
}

/**
 * The cards for `pitches`, in order: each natural once, spelled with sharps; each black key
 * twice, as a sharp then as a flat.
 */
export function cardPool(pitches: readonly Pitch[]): DrillCard[] {
	return pitches.flatMap((pitch): DrillCard[] =>
		isNatural(pitch)
			? [{ pitch, spelling: "sharps" }]
			: [
					{ pitch, spelling: "sharps" },
					{ pitch, spelling: "flats" },
				],
	);
}

/**
 * Draw uniformly from `pool`, never repeating the pitch of `previous` (in either spelling)
 * unless the pool holds only that pitch.
 */
export function drawCard(
	pool: readonly DrillCard[],
	previous: Pitch | null,
	random: RandomSource,
): DrillCard {
	if (pool.length === 0) throw new DrillError("the pool is empty");
	const others = pool.filter((c) => c.pitch !== previous);
	const candidates = others.length > 0 ? others : pool;
	return candidates[Math.floor(random() * candidates.length)] as DrillCard;
}

/**
 * Draw from `pool` with probability proportional to `weight` of the card's pitch, never
 * repeating the pitch of `previous` unless the pool holds only that pitch. Throws
 * `DrillError` for an empty pool or a candidate weight that is not finite and positive.
 */
export function drawWeighted(
	pool: readonly DrillCard[],
	previous: Pitch | null,
	weight: (pitch: Pitch) => number,
	random: RandomSource,
): DrillCard {
	if (pool.length === 0) throw new DrillError("the pool is empty");
	const candidates = pool.filter((c) => c.pitch !== previous);
	if (candidates.length === 0) return drawCard(pool, previous, random);
	const weights = candidates.map((c) => {
		const w = weight(c.pitch);
		if (!Number.isFinite(w) || w <= 0) {
			throw new DrillError("a weight must be finite and above zero");
		}
		return w;
	});
	if (weights.every((w) => w === weights[0])) {
		return drawCard(pool, previous, random);
	}
	let remaining = random() * weights.reduce((sum, w) => sum + w, 0);
	for (let i = 0; i < candidates.length; i++) {
		remaining -= weights[i] as number;
		if (remaining < 0) return candidates[i] as DrillCard;
	}
	return candidates[candidates.length - 1] as DrillCard;
}

/**
 * One turn of an up-and-down run: `ascending` as given, then back down without the top and the
 * bottom note, so repeating the turn plays each end once. Throws `DrillError` for an empty list.
 */
export function upAndDown(ascending: readonly Pitch[]): Pitch[] {
	if (ascending.length === 0) throw new DrillError("the pool is empty");
	return [...ascending, ...ascending.slice(1, -1).reverse()];
}

/**
 * One turn of an up-and-down run as cards: the shape of `upAndDown`, with black keys spelled
 * `"flats"` after the top note and `"sharps"` up to and including it. Naturals are always
 * `"sharps"`. The bottom note opens the turn and the top note ends the climb, so both ends of
 * a black-key range are sharps. Throws `DrillError` for an empty list.
 */
export function upAndDownCards(ascending: readonly Pitch[]): DrillCard[] {
	if (ascending.length === 0) throw new DrillError("the pool is empty");
	const up = ascending.map(
		(pitch): DrillCard => ({ pitch, spelling: "sharps" }),
	);
	const down = ascending
		.slice(1, -1)
		.reverse()
		.map(
			(pitch): DrillCard => ({
				pitch,
				spelling: isNatural(pitch) ? "sharps" : "flats",
			}),
		);
	return [...up, ...down];
}

/** The scales Flashcards can run, as pitches only: no key signature and no label. */
export type ScaleId =
	| "c-major"
	| "a-minor"
	| "f-major"
	| "d-minor"
	| "d-major"
	| "e-minor";

const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11, 12] as const;
const MINOR_STEPS = [0, 2, 3, 5, 7, 8, 10, 12] as const;

/** Each scale's root and steps, in the order the settings list them. */
const SCALES: readonly {
	id: ScaleId;
	root: string;
	steps: readonly number[];
}[] = [
	{ id: "c-major", root: "C4", steps: MAJOR_STEPS },
	{ id: "a-minor", root: "A3", steps: MINOR_STEPS },
	{ id: "f-major", root: "F4", steps: MAJOR_STEPS },
	{ id: "d-minor", root: "D4", steps: MINOR_STEPS },
	{ id: "d-major", root: "D4", steps: MAJOR_STEPS },
	{ id: "e-minor", root: "E4", steps: MINOR_STEPS },
];

/** Every scale id, in list order. */
export const SCALE_IDS: readonly ScaleId[] = SCALES.map((s) => s.id);

export function isScaleId(value: unknown): value is ScaleId {
	return SCALE_IDS.some((id) => id === value);
}

/** The scale's eight notes from root to root, ascending (a major scale, or a natural minor). */
export function scaleNotes(id: ScaleId): Pitch[] {
	const scale = SCALES.find((s) => s.id === id);
	if (scale === undefined) throw new DrillError(`unknown scale ${id}`);
	const root = parsePitch(scale.root) as Pitch;
	return scale.steps.map((step) => (root + step) as Pitch);
}
