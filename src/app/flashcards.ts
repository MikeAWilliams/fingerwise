import { buildPool, type RandomSource, upAndDown } from "../core/drill";
import type { Instrument } from "../core/instrument";
import type { Pitch } from "../core/pitch";
import type { Scores } from "../core/progress";
import { type Settings, smartSamplingApplies } from "../core/settings";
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
 * Where Flashcards takes its next pitch from: up and down the pool in order, else by need
 * when smart sampling applies, else at random. `scores` is read on every draw.
 */
export function flashcardSource(
	settings: Settings,
	instrument: Instrument,
	scores: () => Scores,
	random: RandomSource,
): PitchSource {
	const pool = poolFor(settings, instrument);
	if (settings.order === "up-down") return sequenceSource(upAndDown(pool));
	if (smartSamplingApplies(settings)) return needSource(pool, scores, random);
	return randomSource(pool, random);
}
