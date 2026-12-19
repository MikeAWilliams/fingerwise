import {
	buildPool,
	cardPool,
	type DrillCard,
	type RandomSource,
	type ScaleId,
	scaleNotes,
	upAndDown,
} from "../core/drill";
import type { Instrument } from "../core/instrument";
import type { Pitch, Spelling } from "../core/pitch";
import type { Scores } from "../core/progress";
import { type Settings, smartSamplingApplies } from "../core/settings";
import type { KeySignature, StaffOptions } from "../render/staff";
import {
	type CardSource,
	needSource,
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
 * Where Flashcards takes its next card from: a scale up and back, the pool up and back,
 * else by need when smart sampling applies, else at random. `scores` is read on every draw.
 * A scale never touches the pool, so the range and sharps do not affect it; its cards are
 * spelled from its key. Up and down keeps sharps until it learns flats.
 */
export function flashcardSource(
	settings: Settings,
	instrument: Instrument,
	scores: () => Scores,
	random: RandomSource,
): CardSource {
	if (settings.order === "scale") {
		const spelling = scaleSpelling(settings.scale);
		return sequenceSource(
			upAndDown(scaleNotes(settings.scale)).map(
				(pitch): DrillCard => ({ pitch, spelling }),
			),
		);
	}
	const pitches = poolFor(settings, instrument);
	if (settings.order === "up-down") {
		return sequenceSource(
			upAndDown(pitches).map(
				(pitch): DrillCard => ({ pitch, spelling: "sharps" }),
			),
		);
	}
	const pool = cardPool(pitches);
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

/** The spelling a scale's cards carry: flats in F, else sharps. */
function scaleSpelling(scale: ScaleId): Spelling {
	return SCALE_KEYS[scale] === "F" ? "flats" : "sharps";
}

/**
 * The Flashcards staff: the card's spelling, and in Scale order the scale's key too. Returns
 * `base` itself when the order is not Scale and the spelling is already `base.accidentals`.
 */
export function flashcardStaff(
	settings: Settings,
	base: StaffOptions,
	spelling: Spelling,
): StaffOptions {
	if (settings.order !== "scale") {
		return spelling === base.accidentals
			? base
			: { ...base, accidentals: spelling };
	}
	return {
		...base,
		keySignature: SCALE_KEYS[settings.scale],
		accidentals: spelling,
	};
}
