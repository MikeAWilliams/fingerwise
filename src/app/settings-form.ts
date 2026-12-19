import { isScaleId, type ScaleId, scaleNotes } from "../core/drill";
import type { Instrument } from "../core/instrument";
import {
	formatPitch,
	isNatural,
	type Pitch,
	pitchesInRange,
} from "../core/pitch";
import {
	isMode,
	isOrder,
	isPractice,
	isScoring,
	isValidBarsPerLine,
	isValidTolerance,
	MAX_DELAY_SECONDS,
	MIN_DELAY_SECONDS,
	MIN_SOUND_DELAY_SECONDS,
	MIN_SOUND_DURATION_SECONDS,
	type Mode,
	type Order,
	type Practice,
	type Scoring,
	type Settings,
	setTimings,
} from "../core/settings";
import { formatSeconds } from "./section";

/** The Mode list's choices, in order, with their labels. */
export const MODE_LABELS: Record<Mode, string> = {
	flashcards: "Flashcards",
	song: "Song",
	tuner: "Tuner",
};

/** The Practice list's choices, in order, with their labels. */
export const PRACTICE_LABELS: Record<Practice, string> = {
	single: "Single note",
	tempo: "Tempo",
};

/** What each mode does, shown under its name in the Mode set. */
export const MODE_DESCRIPTIONS: Record<Mode, string> = {
	flashcards:
		"A note appears on the staff. Play it, then see its name and fingering.",
	song: "Play a whole tune from sheet music, note by note or in time.",
	tuner: "Play any note to see which note it is and how in tune it is.",
};

/** The Order set's choices, in order, with their labels. */
export const ORDER_LABELS: Record<Order, string> = {
	random: "Random",
	"up-down": "Up and down",
	scale: "Scale",
};

/** What each order does, shown under its name in the Order set. */
export const ORDER_DESCRIPTIONS: Record<Order, string> = {
	random: "Notes from your range in no fixed order.",
	"up-down":
		"Every note in your range, from the lowest to the highest and back.",
	scale: "One octave of a scale, up and back, with its key signature.",
};

/** The Scale list's choices, in order, with their labels. */
export const SCALE_LABELS: Record<ScaleId, string> = {
	"c-major": "C major",
	"a-minor": "A minor",
	"f-major": "F major",
	"d-minor": "D minor",
	"d-major": "D major",
	"e-minor": "E minor",
};

/** A scale's entry in the Scale list: its name and its notes' ends, such as "C major (C4 to C5)". */
export function scaleOptionLabel(id: ScaleId): string {
	const notes = scaleNotes(id);
	const first = formatPitch(notes[0] as Pitch);
	const last = formatPitch(notes[notes.length - 1] as Pitch);
	return `${SCALE_LABELS[id]} (${first} to ${last})`;
}

/** What each practice does, shown under its name in the Practice set. */
export const PRACTICE_DESCRIPTIONS: Record<Practice, string> = {
	single:
		"No clock. Each note waits for you, and its fingering shows if you need it.",
	tempo:
		"Play in time as the play head moves at the tune's tempo, and get a score.",
};

/** The line under Single note's advance delay while it is greyed out. */
export const SINGLE_ADVANCE_NOTE = "Used with the microphone off";

export type SettingsSection = "cards" | "sound" | "song" | "single";

/** The folded sections Settings shows, in order; the first one opens. Tuner has none. */
export function settingsSections(settings: Settings): SettingsSection[] {
	if (settings.mode === "tuner") return [];
	if (settings.mode === "flashcards") return ["cards", "sound"];
	return settings.practice === "single" ? ["song", "single"] : ["song"];
}

/** The Metronome checkbox shows at the top in Song's Tempo; hidden, it keeps its value. */
export function metronomeShown(settings: Settings): boolean {
	return settings.mode === "song" && settings.practice === "tempo";
}

/** The "Judge my playing" checkbox is hidden in Tuner, where the microphone is always on. */
export function judgeCheckboxShown(settings: Settings): boolean {
	return settings.mode !== "tuner";
}

/** The controls that carry a help line in Settings. */
export type HelpControl =
	| "revealDelay"
	| "autoAdvance"
	| "advanceDelay"
	| "smartSampling"
	| "resetProgress"
	| "playNote"
	| "soundDelay"
	| "soundDuration"
	| "barsPerLine"
	| "fingeringDelay"
	| "singleAdvanceDelay"
	| "metronome"
	| "tolerance";

/** The help line under each control in its section. */
export const HELP_LINES: Record<HelpControl, string> = {
	revealDelay: "Time to play the note before its name and fingering show.",
	autoAdvance: "Shows the next card on its own after the advance delay.",
	advanceDelay: "How long a revealed card stays before the next one.",
	smartSampling: "Notes you miss come up more often.",
	resetProgress: "Clears the record of which notes you miss.",
	playNote: "Plays the note after the reveal, so you can check by ear.",
	soundDelay: "Wait after the reveal before the note plays.",
	soundDuration: "How long the note sounds.",
	barsPerLine: "How many bars each line of music holds.",
	fingeringDelay:
		"How long a note waits before its fingering shows. A tap shows it sooner.",
	singleAdvanceDelay: "How long the fingering shows before the next note.",
	metronome: "A click on every beat.",
	tolerance:
		"How far off pitch, in cents, still counts as right. 100¢ is a semitone; lower is stricter.",
};

/** The id of a control's help line, which its input's `aria-describedby` names. */
export function helpId(control: HelpControl): string {
	return `help-${control}`;
}

/** Single note's advance delay is used with the microphone off, so judging greys it out. */
export function singleAdvanceDisabled(settings: Settings): boolean {
	return settings.judgeEnabled;
}

/** One line of the Single note section's values, shown while it is closed. */
export function singleNoteSummary(settings: Settings): string {
	return `fingering ${formatSeconds(settings.fingeringDelaySeconds)}, advance ${formatSeconds(settings.singleAdvanceDelaySeconds)}`;
}

/** The settings with `value` as the mode, or unchanged when it is not a mode. */
export function applyModeInput(settings: Settings, value: string): Settings {
	if (!isMode(value)) return settings;
	return { ...settings, mode: value };
}

/** The settings with `value` as the order, or unchanged when it is not an order. */
export function applyOrderInput(settings: Settings, value: string): Settings {
	if (!isOrder(value)) return settings;
	return { ...settings, order: value };
}

/** The settings with `value` as the scale, or unchanged when it is not a scale. */
export function applyScaleInput(settings: Settings, value: string): Settings {
	if (!isScaleId(value)) return settings;
	return { ...settings, scale: value };
}

/** The Scale list shows in Flashcards with the Scale order; hidden, it keeps its value. */
export function scaleShown(settings: Settings): boolean {
	return settings.mode === "flashcards" && settings.order === "scale";
}

/** The range and Include sharps shape the pool, which a scale does not use. */
export function rangeShown(settings: Settings): boolean {
	return settings.order !== "scale";
}

/** Smart sampling draws random cards, so its control shows only with the Random order. */
export function smartSamplingShown(settings: Settings): boolean {
	return settings.order === "random";
}

/** The settings with `value` as the practice, or unchanged when it is not a practice. */
export function applyPracticeInput(
	settings: Settings,
	value: string,
): Settings {
	if (!isPractice(value)) return settings;
	return { ...settings, practice: value };
}

/** Asked before progress is cleared. */
export const RESET_CONFIRM = "Reset progress? This can't be undone.";

/** The Scoring set's choices, in order, with their labels. */
export const SCORING_LABELS: Record<Scoring, string> = {
	live: "Live feedback",
	after: "After the song",
};

/** What each scoring does, shown under its name in the Scoring set. */
export const SCORING_DESCRIPTIONS: Record<Scoring, string> = {
	live: "Colours each note as you play.",
	after: "Keeps the view clean and scores at the end.",
};

/** The Scoring set shows at the top in Song's Tempo with judging on; hidden, it keeps its value. */
export function scoringShown(settings: Settings): boolean {
	return (
		settings.mode === "song" &&
		settings.practice === "tempo" &&
		settings.judgeEnabled
	);
}

/** The settings with `value` as the scoring, or unchanged when it is not "live" or "after". */
export function applyScoringInput(settings: Settings, value: string): Settings {
	if (!isScoring(value)) return settings;
	return { ...settings, scoring: value };
}

/** The smart sampling checkbox is off-limits without judging. */
export function smartSamplingDisabled(settings: Settings): boolean {
	return !settings.judgeEnabled;
}

/** The line under the smart sampling checkbox while judging is off, else null. */
export function smartSamplingNote(settings: Settings): string | null {
	return settings.judgeEnabled ? null : "Needs Judge my playing";
}

/** Shown under the auto-advance checkbox with judging on: what turning it off does. */
export const AUTO_ADVANCE_RETRY_NOTE =
	"Off: keep playing a missed note until it is right";

/** The note under the auto-advance checkbox: with judging on, what off does; otherwise none. */
export function autoAdvanceNote(settings: Settings): string | null {
	return settings.judgeEnabled ? AUTO_ADVANCE_RETRY_NOTE : null;
}

/** One line of the Cards section's values, shown while it is closed. */
export function cardsSummary(settings: Settings): string {
	const range = rangeShown(settings)
		? [
				`${formatPitch(settings.lowest)} to ${formatPitch(settings.highest)}`,
				settings.includeSharps ? "sharps and flats" : "naturals",
			]
		: [];
	return [
		...range,
		`reveal ${formatSeconds(settings.delaySeconds)}`,
		settings.autoAdvance
			? `advance ${formatSeconds(settings.advanceDelaySeconds)}`
			: "advance off",
	].join(", ");
}

/** One line of the Sound section's values, shown while it is closed. */
export function soundSummary(settings: Settings): string {
	if (!settings.soundEnabled) return "off";
	return `on, after ${formatSeconds(settings.soundDelaySeconds)}, for ${formatSeconds(settings.soundDurationSeconds)}`;
}

function offered(settings: Settings, lowest: Pitch, highest: Pitch): Pitch[] {
	if (lowest > highest) return [];
	return pitchesInRange(lowest, highest).filter(
		(p) => settings.includeSharps || isNatural(p),
	);
}

/** Choices for the lowest pitch: the written range up to, but not including, the highest. */
export function lowestOptions(
	instrument: Instrument,
	settings: Settings,
): Pitch[] {
	return offered(settings, instrument.lowest, (settings.highest - 1) as Pitch);
}

/** Choices for the highest pitch: the written range above, but not including, the lowest. */
export function highestOptions(
	instrument: Instrument,
	settings: Settings,
): Pitch[] {
	return offered(settings, (settings.lowest + 1) as Pitch, instrument.highest);
}

function isDelayInput(value: number): boolean {
	return (
		Number.isFinite(value) &&
		value >= MIN_DELAY_SECONDS &&
		value <= MAX_DELAY_SECONDS
	);
}

/** The settings with `value` as the reveal delay, or unchanged when it is not a finite number from 0.5 to 30. */
export function applyDelayInput(settings: Settings, value: number): Settings {
	if (!isDelayInput(value)) return settings;
	return { ...settings, delaySeconds: value };
}

/** The settings with `value` as the advance delay, or unchanged when it is not a finite number from 0.5 to 30. */
export function applyAdvanceDelayInput(
	settings: Settings,
	value: number,
): Settings {
	if (!isDelayInput(value)) return settings;
	return { ...settings, advanceDelaySeconds: value };
}

/** The settings with `value` as Single note's fingering delay, or unchanged when it is not a finite number from 0.5 to 30. */
export function applyFingeringDelayInput(
	settings: Settings,
	value: number,
): Settings {
	if (!isDelayInput(value)) return settings;
	return { ...settings, fingeringDelaySeconds: value };
}

/** The settings with `value` as Single note's advance delay, or unchanged when it is not a finite number from 0.5 to 30. */
export function applySingleAdvanceDelayInput(
	settings: Settings,
	value: number,
): Settings {
	if (!isDelayInput(value)) return settings;
	return { ...settings, singleAdvanceDelaySeconds: value };
}

/** The settings with `value` as the tolerance, or unchanged when it is not a finite number from 10 to 45. */
export function applyToleranceInput(
	settings: Settings,
	value: number,
): Settings {
	if (!isValidTolerance(value)) return settings;
	return { ...settings, toleranceCents: value };
}

/** The settings with `value` as the bars per line, or unchanged when it is not a whole number from 1 to 4. */
export function applyBarsPerLineInput(
	settings: Settings,
	value: number,
): Settings {
	if (!isValidBarsPerLine(value)) return settings;
	return { ...settings, barsPerLine: value };
}

export type TimingField =
	| "soundDelaySeconds"
	| "soundDurationSeconds"
	| "advanceDelaySeconds";

const TIMING_MIN: Record<TimingField, number> = {
	soundDelaySeconds: MIN_SOUND_DELAY_SECONDS,
	soundDurationSeconds: MIN_SOUND_DURATION_SECONDS,
	advanceDelaySeconds: MIN_DELAY_SECONDS,
};

/**
 * A timing edit from an input. Out of bounds or not finite: unchanged, no message,
 * like the delay inputs. In bounds: the new settings, or unchanged with the reason
 * when the sound would outlast the advance delay.
 */
export function editTiming(
	settings: Settings,
	field: TimingField,
	value: number,
): { settings: Settings; rejected: string | null } {
	if (
		!Number.isFinite(value) ||
		value < TIMING_MIN[field] ||
		value > MAX_DELAY_SECONDS
	) {
		return { settings, rejected: null };
	}
	const result = setTimings(settings, { [field]: value });
	if (!result.ok) return { settings, rejected: result.reason };
	return { settings: result.settings, rejected: null };
}
