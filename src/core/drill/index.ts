import type { Instrument } from "../instrument";
import { isNatural, type Pitch, parsePitch, pitchesInRange } from "../pitch";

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

/** Draw uniformly from `pool`, never repeating `previous` unless it is the only pitch. */
export function drawPitch(
	pool: readonly Pitch[],
	previous: Pitch | null,
	random: RandomSource,
): Pitch {
	if (pool.length === 0) throw new DrillError("the pool is empty");
	if (pool.length === 1) return pool[0] as Pitch;
	const candidates = pool.filter((p) => p !== previous);
	return candidates[Math.floor(random() * candidates.length)] as Pitch;
}

/**
 * Draw from `pool` with probability proportional to `weight`, never repeating `previous`
 * unless it is the only pitch. Throws `DrillError` for an empty pool or a candidate weight
 * that is not finite and positive.
 */
export function drawWeighted(
	pool: readonly Pitch[],
	previous: Pitch | null,
	weight: (pitch: Pitch) => number,
	random: RandomSource,
): Pitch {
	if (pool.length === 0) throw new DrillError("the pool is empty");
	if (pool.length === 1) return pool[0] as Pitch;
	const candidates = pool.filter((p) => p !== previous);
	if (candidates.length === 0) return pool[0] as Pitch;
	const weights = candidates.map((p) => {
		const w = weight(p);
		if (!Number.isFinite(w) || w <= 0) {
			throw new DrillError("a weight must be finite and above zero");
		}
		return w;
	});
	if (weights.every((w) => w === weights[0])) {
		return drawPitch(pool, previous, random);
	}
	let remaining = random() * weights.reduce((sum, w) => sum + w, 0);
	for (let i = 0; i < candidates.length; i++) {
		remaining -= weights[i] as number;
		if (remaining < 0) return candidates[i] as Pitch;
	}
	return candidates[candidates.length - 1] as Pitch;
}

/**
 * One turn of an up-and-down run: `ascending` as given, then back down without the top and the
 * bottom note, so repeating the turn plays each end once. Throws `DrillError` for an empty list.
 */
export function upAndDown(ascending: readonly Pitch[]): Pitch[] {
	if (ascending.length === 0) throw new DrillError("the pool is empty");
	return [...ascending, ...ascending.slice(1, -1).reverse()];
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
