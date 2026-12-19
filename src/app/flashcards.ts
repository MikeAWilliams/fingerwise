import {
	buildPool,
	type RandomSource,
	type ScaleId,
	scaleNotes,
	upAndDown,
} from "../core/drill";
import type { Instrument } from "../core/instrument";
import type { Pitch } from "../core/pitch";
import type { Scores } from "../core/progress";
import { type Settings, smartSamplingApplies } from "../core/settings";
import type { KeySignature, StaffOptions } from "../render/staff";
import {
	needSource,
	type PitchSource,
	randomSource,
	sequenceSource,
} from "./card-flow";

/** Every pitch Flashcards may deal: the note range, with or without sharps. */
export function poolFor(settings: Settings, instrument: Instrument): Pitch[] {
	return buildPool(instrument, {
		lowest: settings.lowest,
		highest: settings.highest,
		includeSharps: settings.includeSharps,
	});
}

/**
 * Where Flashcards takes its next pitch from: a scale up and back, the pool up and back,
 * else by need when smart sampling applies, else at random. `scores` is read on every draw.
 * A scale never touches the pool, so the range and sharps do not affect it.
 */
export function flashcardSource(
	settings: Settings,
	instrument: Instrument,
	scores: () => Scores,
	random: RandomSource,
): PitchSource {
	if (settings.order === "scale") {
		return sequenceSource(upAndDown(scaleNotes(settings.scale)));
	}
	const pool = poolFor(settings, instrument);
	if (settings.order === "up-down") return sequenceSource(upAndDown(pool));
	if (smartSamplingApplies(settings)) return needSource(pool, scores, random);
	return randomSource(pool, random);
}

/** The key signature each scale is drawn in. */
export const SCALE_KEYS: Record<ScaleId, KeySignature> = {
	"c-major": "C",
	"a-minor": "C",
	"f-major": "F",
	"d-minor": "F",
	"d-major": "D",
	"e-minor": "G",
};

/** The Flashcards staff: `base` itself unless the order is Scale, else `base` with the scale's key and its spelling (flats in F). */
export function flashcardStaff(
	settings: Settings,
	base: StaffOptions,
): StaffOptions {
	if (settings.order !== "scale") return base;
	const keySignature = SCALE_KEYS[settings.scale];
	return {
		...base,
		keySignature,
		accidentals: keySignature === "F" ? "flats" : "sharps",
	};
}
