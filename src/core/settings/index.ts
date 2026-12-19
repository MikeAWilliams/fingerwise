import { isScaleId, type ScaleId } from "../drill";
import type { Instrument } from "../instrument";
import { formatPitch, isNatural, type Pitch, parsePitch } from "../pitch";

/** When a timed song's judging shows: as the notes play, or all at once after the song. */
export type Scoring = "live" | "after";

export function isScoring(value: unknown): value is Scoring {
	return value === "live" || value === "after";
}

/** What the player does: drill random cards from the range, drill a song, or tune (the note played and its offset). */
export type Mode = "flashcards" | "song" | "tuner";

export function isMode(value: unknown): value is Mode {
	return value === "flashcards" || value === "song" || value === "tuner";
}

/** How a song is practised: one note at a time, or in tempo through the whole song. */
export type Practice = "single" | "tempo";

export function isPractice(value: unknown): value is Practice {
	return value === "single" || value === "tempo";
}

/** How Flashcards deals its cards: at random, or up the range and back down. */
export type Order = "random" | "up-down" | "scale";

export function isOrder(value: unknown): value is Order {
	return value === "random" || value === "up-down" || value === "scale";
}

export interface Settings {
	lowest: Pitch;
	highest: Pitch;
	includeSharps: boolean;
	delaySeconds: number;
	autoAdvance: boolean;
	advanceDelaySeconds: number;
	soundEnabled: boolean;
	soundDelaySeconds: number;
	soundDurationSeconds: number;
	judgeEnabled: boolean;
	smartSampling: boolean;
	toleranceCents: number;
	mode: Mode;
	order: Order;
	/** With the Scale order: which scale. Kept while another order is chosen. */
	scale: ScaleId;
	practice: Practice;
	/** Single note: seconds before the fingering shows. */
	fingeringDelaySeconds: number;
	/** Single note, microphone off: seconds after the fingering shows before the next note. */
	singleAdvanceDelaySeconds: number;
	metronome: boolean;
	scoring: Scoring;
	barsPerLine: number;
	songAbc: string;
	/** The chosen tune's 1-based position in the song text. */
	songTune: number;
	/** The chosen tempo in quarter notes per minute; null is the tune's own. */
	songTempo: number | null;
}

/** Serialized form shared by the defaults file and storage; pitches are note names. */
export interface SettingsJson {
	lowest: string;
	highest: string;
	includeSharps: boolean;
	delaySeconds: number;
	autoAdvance: boolean;
	advanceDelaySeconds: number;
	soundEnabled: boolean;
	soundDelaySeconds: number;
	soundDurationSeconds: number;
	judgeEnabled: boolean;
	smartSampling: boolean;
	toleranceCents: number;
	mode: Mode;
	order: Order;
	scale: ScaleId;
	practice: Practice;
	/** Single note: seconds before the fingering shows. */
	fingeringDelaySeconds: number;
	/** Single note, microphone off: seconds after the fingering shows before the next note. */
	singleAdvanceDelaySeconds: number;
	metronome: boolean;
	scoring: Scoring;
	barsPerLine: number;
	songAbc: string;
	/** The chosen tune's 1-based position in the song text. */
	songTune: number;
	/** The chosen tempo in quarter notes per minute; null is the tune's own. */
	songTempo: number | null;
}

export const MIN_DELAY_SECONDS = 0.5;
export const MAX_DELAY_SECONDS = 30;
export const MIN_SOUND_DELAY_SECONDS = 0;
export const MIN_SOUND_DURATION_SECONDS = 0.5;
export const MIN_TOLERANCE_CENTS = 10;
export const MAX_TOLERANCE_CENTS = 45;
/** Bars on each line of a timed song's staff. */
export const MIN_BARS_PER_LINE = 1;
export const MAX_BARS_PER_LINE = 4;
/** Longest song text kept, in characters. Settings only check the length; the ABC adapter reads the text. */
export const MAX_SONG_CHARS = 10000;

export class SettingsError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "SettingsError";
	}
}

export type SettingsResult =
	| { ok: true; settings: Settings }
	| { ok: false; reason: string };

export type SharpsResult = SettingsResult;

export function toSettingsJson(settings: Settings): SettingsJson {
	return {
		lowest: formatPitch(settings.lowest),
		highest: formatPitch(settings.highest),
		includeSharps: settings.includeSharps,
		delaySeconds: settings.delaySeconds,
		autoAdvance: settings.autoAdvance,
		advanceDelaySeconds: settings.advanceDelaySeconds,
		soundEnabled: settings.soundEnabled,
		soundDelaySeconds: settings.soundDelaySeconds,
		soundDurationSeconds: settings.soundDurationSeconds,
		judgeEnabled: settings.judgeEnabled,
		smartSampling: settings.smartSampling,
		toleranceCents: settings.toleranceCents,
		mode: settings.mode,
		order: settings.order,
		scale: settings.scale,
		practice: settings.practice,
		fingeringDelaySeconds: settings.fingeringDelaySeconds,
		singleAdvanceDelaySeconds: settings.singleAdvanceDelaySeconds,
		metronome: settings.metronome,
		scoring: settings.scoring,
		barsPerLine: settings.barsPerLine,
		songAbc: settings.songAbc,
		songTune: settings.songTune,
		songTempo: settings.songTempo,
	};
}

/** Move a sharp low bound up and a sharp high bound down to a natural. Null when no range is left. */
export function snapToNaturals(
	lowest: Pitch,
	highest: Pitch,
): { lowest: Pitch; highest: Pitch } | null {
	const low = (isNatural(lowest) ? lowest : lowest + 1) as Pitch;
	const high = (isNatural(highest) ? highest : highest - 1) as Pitch;
	return low < high ? { lowest: low, highest: high } : null;
}

export function canTurnSharpsOff(settings: Settings): boolean {
	return snapToNaturals(settings.lowest, settings.highest) !== null;
}

export function setIncludeSharps(
	settings: Settings,
	on: boolean,
): SharpsResult {
	if (on) return { ok: true, settings: { ...settings, includeSharps: true } };
	const snapped = snapToNaturals(settings.lowest, settings.highest);
	if (snapped === null) {
		return {
			ok: false,
			reason: "Turning sharps and flats off would leave no notes in the range.",
		};
	}
	return {
		ok: true,
		settings: { ...settings, ...snapped, includeSharps: false },
	};
}

/** The sum rule only holds a sound inside the advance wait when both are on. */
export function soundRuleApplies(s: Settings): boolean {
	return s.soundEnabled && s.autoAdvance;
}

/** Grades are stored only while the stored smart sampling setting and judging are on, in Flashcards, whatever the order. */
export function gradesRecorded(s: Settings): boolean {
	return s.smartSampling && s.judgeEnabled && s.mode === "flashcards";
}

/** Smart sampling draws by need, which takes the judge's grades and a random draw, so it needs recorded grades and the Random order. */
export function smartSamplingApplies(s: Settings): boolean {
	return gradesRecorded(s) && s.order === "random";
}

/** Tempo times the whole song, so it needs Song mode with the Tempo practice. */
export function tempoApplies(s: Settings): boolean {
	return s.mode === "song" && s.practice === "tempo";
}

/** Single note steps through the song one note at a time. */
export function singleNoteApplies(s: Settings): boolean {
	return s.mode === "song" && s.practice === "single";
}

/** The metronome clicks on every beat of a timed song, so it needs Tempo. */
export function metronomeApplies(s: Settings): boolean {
	return tempoApplies(s) && s.metronome;
}

/** Scoring after the song hides the judging until the end, so it needs Tempo and judging on. */
export function scoringAfterApplies(s: Settings): boolean {
	return tempoApplies(s) && s.judgeEnabled && s.scoring === "after";
}

/** Sound delay plus duration fits in the advance delay (compared with a tolerance for half seconds). */
export function soundFits(s: Settings): boolean {
	return (
		s.soundDelaySeconds + s.soundDurationSeconds <= s.advanceDelaySeconds + 1e-9
	);
}

export function breaksSoundRule(s: Settings): boolean {
	return soundRuleApplies(s) && !soundFits(s);
}

export function soundTooLongReason(s: Settings): string {
	const total = s.soundDelaySeconds + s.soundDurationSeconds;
	return `Sound delay plus duration (${total} s) is longer than the advance delay (${s.advanceDelaySeconds} s)`;
}

export function canTurnSoundOn(s: Settings): boolean {
	return !breaksSoundRule({ ...s, soundEnabled: true });
}

export function canTurnAutoAdvanceOn(s: Settings): boolean {
	return !breaksSoundRule({ ...s, autoAdvance: true });
}

export function setSoundEnabled(s: Settings, on: boolean): SettingsResult {
	const next = { ...s, soundEnabled: on };
	if (breaksSoundRule(next)) {
		return { ok: false, reason: soundTooLongReason(next) };
	}
	return { ok: true, settings: next };
}

export function setAutoAdvance(s: Settings, on: boolean): SettingsResult {
	const next = { ...s, autoAdvance: on };
	if (breaksSoundRule(next)) {
		return { ok: false, reason: soundTooLongReason(next) };
	}
	return { ok: true, settings: next };
}

export type TimingPatch = Partial<
	Pick<
		Settings,
		"soundDelaySeconds" | "soundDurationSeconds" | "advanceDelaySeconds"
	>
>;

/** Apply a timing edit, or reject it when the sound would outlast the advance delay. */
export function setTimings(s: Settings, patch: TimingPatch): SettingsResult {
	const next = { ...s, ...patch };
	if (breaksSoundRule(next)) {
		return {
			ok: false,
			reason:
				"The sound delay plus the sound duration must not exceed the advance delay.",
		};
	}
	return { ok: true, settings: next };
}

function isValidSoundDelay(value: unknown): value is number {
	return (
		typeof value === "number" &&
		Number.isFinite(value) &&
		value >= MIN_SOUND_DELAY_SECONDS &&
		value <= MAX_DELAY_SECONDS
	);
}

function isValidSoundDuration(value: unknown): value is number {
	return (
		typeof value === "number" &&
		Number.isFinite(value) &&
		value >= MIN_SOUND_DURATION_SECONDS &&
		value <= MAX_DELAY_SECONDS
	);
}

/** A finite number of cents from 10 to 45, so a tone nearer the next semitone is never correct. */
export function isValidTolerance(value: unknown): value is number {
	return (
		typeof value === "number" &&
		Number.isFinite(value) &&
		value >= MIN_TOLERANCE_CENTS &&
		value <= MAX_TOLERANCE_CENTS
	);
}

function isValidDelay(value: unknown): value is number {
	return (
		typeof value === "number" &&
		Number.isFinite(value) &&
		value >= MIN_DELAY_SECONDS &&
		value <= MAX_DELAY_SECONDS
	);
}

/** A whole number of bars from 1 to 4. */
export function isValidBarsPerLine(value: unknown): value is number {
	return (
		typeof value === "number" &&
		Number.isInteger(value) &&
		value >= MIN_BARS_PER_LINE &&
		value <= MAX_BARS_PER_LINE
	);
}

/** The chosen tune's position: a whole number from 1. Whether the text has that many tunes is for the app to check. */
export function isValidSongTune(value: unknown): value is number {
	return Number.isInteger(value) && (value as number) >= 1;
}

/** The chosen tempo: null (the tune's own) or a finite number above 0. */
export function isValidSongTempo(value: unknown): value is number | null {
	return (
		value === null ||
		(typeof value === "number" && Number.isFinite(value) && value > 0)
	);
}

function isValidSongText(value: unknown): value is string {
	return typeof value === "string" && value.length <= MAX_SONG_CHARS;
}

function pitchOrNull(value: unknown): Pitch | null {
	return typeof value === "string" ? parsePitch(value) : null;
}

function clamp(p: Pitch, instrument: Instrument): Pitch {
	return Math.min(Math.max(p, instrument.lowest), instrument.highest) as Pitch;
}

/** Make any input into usable settings; invalid parts fall back to `defaults`. Never throws. */
export function validateSettings(
	raw: unknown,
	instrument: Instrument,
	defaults: Settings,
): Settings {
	const obj =
		typeof raw === "object" && raw !== null
			? (raw as Record<string, unknown>)
			: {};

	let lowest = clamp(pitchOrNull(obj.lowest) ?? defaults.lowest, instrument);
	let highest = clamp(pitchOrNull(obj.highest) ?? defaults.highest, instrument);
	let includeSharps =
		typeof obj.includeSharps === "boolean"
			? obj.includeSharps
			: defaults.includeSharps;
	const delaySeconds = isValidDelay(obj.delaySeconds)
		? obj.delaySeconds
		: defaults.delaySeconds;
	const autoAdvance =
		typeof obj.autoAdvance === "boolean"
			? obj.autoAdvance
			: defaults.autoAdvance;
	const advanceDelaySeconds = isValidDelay(obj.advanceDelaySeconds)
		? obj.advanceDelaySeconds
		: defaults.advanceDelaySeconds;
	const soundEnabled =
		typeof obj.soundEnabled === "boolean"
			? obj.soundEnabled
			: defaults.soundEnabled;
	const soundDelaySeconds = isValidSoundDelay(obj.soundDelaySeconds)
		? obj.soundDelaySeconds
		: defaults.soundDelaySeconds;
	const soundDurationSeconds = isValidSoundDuration(obj.soundDurationSeconds)
		? obj.soundDurationSeconds
		: defaults.soundDurationSeconds;
	const judgeEnabled =
		typeof obj.judgeEnabled === "boolean"
			? obj.judgeEnabled
			: defaults.judgeEnabled;
	const smartSampling =
		typeof obj.smartSampling === "boolean"
			? obj.smartSampling
			: defaults.smartSampling;
	const toleranceCents = isValidTolerance(obj.toleranceCents)
		? obj.toleranceCents
		: defaults.toleranceCents;

	// Data saved before F16 has useSong and keepTempo instead; they are read only here.
	const oldMode: Mode | null =
		typeof obj.useSong === "boolean"
			? obj.useSong
				? "song"
				: "flashcards"
			: null;
	const oldPractice: Practice | null =
		typeof obj.keepTempo === "boolean"
			? obj.keepTempo
				? "tempo"
				: "single"
			: null;
	const mode = isMode(obj.mode) ? obj.mode : (oldMode ?? defaults.mode);
	const order = isOrder(obj.order) ? obj.order : defaults.order;
	const scale = isScaleId(obj.scale) ? obj.scale : defaults.scale;
	const practice = isPractice(obj.practice)
		? obj.practice
		: (oldPractice ?? defaults.practice);
	const fingeringDelaySeconds = isValidDelay(obj.fingeringDelaySeconds)
		? obj.fingeringDelaySeconds
		: defaults.fingeringDelaySeconds;
	const singleAdvanceDelaySeconds = isValidDelay(obj.singleAdvanceDelaySeconds)
		? obj.singleAdvanceDelaySeconds
		: defaults.singleAdvanceDelaySeconds;
	const metronome =
		typeof obj.metronome === "boolean" ? obj.metronome : defaults.metronome;
	const scoring = isScoring(obj.scoring) ? obj.scoring : defaults.scoring;
	const barsPerLine = isValidBarsPerLine(obj.barsPerLine)
		? obj.barsPerLine
		: defaults.barsPerLine;
	// Text saved empty (or never saved) takes the defaults' song, the example.
	const songAbc =
		isValidSongText(obj.songAbc) && obj.songAbc !== ""
			? obj.songAbc
			: defaults.songAbc;
	const songTune = isValidSongTune(obj.songTune)
		? obj.songTune
		: defaults.songTune;
	const songTempo = isValidSongTempo(obj.songTempo)
		? obj.songTempo
		: defaults.songTempo;

	if (lowest >= highest) {
		lowest = defaults.lowest;
		highest = defaults.highest;
	}
	if (!includeSharps) {
		const snapped = snapToNaturals(lowest, highest);
		if (snapped === null) {
			lowest = defaults.lowest;
			highest = defaults.highest;
			includeSharps = defaults.includeSharps;
		} else {
			({ lowest, highest } = snapped);
		}
	}
	const result: Settings = {
		lowest,
		highest,
		includeSharps,
		delaySeconds,
		autoAdvance,
		advanceDelaySeconds,
		soundEnabled,
		soundDelaySeconds,
		soundDurationSeconds,
		judgeEnabled,
		smartSampling,
		toleranceCents,
		mode,
		order,
		scale,
		practice,
		fingeringDelaySeconds,
		singleAdvanceDelaySeconds,
		metronome,
		scoring,
		barsPerLine,
		songAbc,
		songTune,
		songTempo,
	};
	if (!breaksSoundRule(result)) return result;
	return {
		...result,
		soundDelaySeconds: defaults.soundDelaySeconds,
		soundDurationSeconds: defaults.soundDurationSeconds,
		advanceDelaySeconds: defaults.advanceDelaySeconds,
	};
}

/** Strict parse of the defaults file: throws `SettingsError` unless the file is valid as written. */
export function parseDefaults(raw: unknown, instrument: Instrument): Settings {
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
		throw new SettingsError("defaults must be an object");
	}
	const obj = raw as Record<string, unknown>;

	const lowest = pitchOrNull(obj.lowest);
	if (lowest === null)
		throw new SettingsError("lowest must be a note name such as A3");
	const highest = pitchOrNull(obj.highest);
	if (highest === null)
		throw new SettingsError("highest must be a note name such as F5");
	if (typeof obj.includeSharps !== "boolean") {
		throw new SettingsError("includeSharps must be true or false");
	}
	if (!isValidDelay(obj.delaySeconds)) {
		throw new SettingsError(
			`delaySeconds must be a number from ${MIN_DELAY_SECONDS} to ${MAX_DELAY_SECONDS}`,
		);
	}
	if (typeof obj.autoAdvance !== "boolean") {
		throw new SettingsError("autoAdvance must be true or false");
	}
	if (!isValidDelay(obj.advanceDelaySeconds)) {
		throw new SettingsError(
			`advanceDelaySeconds must be a number from ${MIN_DELAY_SECONDS} to ${MAX_DELAY_SECONDS}`,
		);
	}
	if (typeof obj.soundEnabled !== "boolean") {
		throw new SettingsError("soundEnabled must be true or false");
	}
	if (!isValidSoundDelay(obj.soundDelaySeconds)) {
		throw new SettingsError(
			`soundDelaySeconds must be a number from ${MIN_SOUND_DELAY_SECONDS} to ${MAX_DELAY_SECONDS}`,
		);
	}
	if (!isValidSoundDuration(obj.soundDurationSeconds)) {
		throw new SettingsError(
			`soundDurationSeconds must be a number from ${MIN_SOUND_DURATION_SECONDS} to ${MAX_DELAY_SECONDS}`,
		);
	}
	if (typeof obj.judgeEnabled !== "boolean") {
		throw new SettingsError("judgeEnabled must be true or false");
	}
	if (typeof obj.smartSampling !== "boolean") {
		throw new SettingsError("smartSampling must be true or false");
	}
	if (!isValidTolerance(obj.toleranceCents)) {
		throw new SettingsError(
			`toleranceCents must be a number from ${MIN_TOLERANCE_CENTS} to ${MAX_TOLERANCE_CENTS}`,
		);
	}
	if (!isMode(obj.mode)) {
		throw new SettingsError('mode must be "flashcards", "song" or "tuner"');
	}
	if (!isOrder(obj.order)) {
		throw new SettingsError('order must be "random", "up-down" or "scale"');
	}
	if (!isScaleId(obj.scale)) {
		throw new SettingsError(
			'scale must be "c-major", "a-minor", "f-major", "d-minor", "d-major" or "e-minor"',
		);
	}
	if (!isPractice(obj.practice)) {
		throw new SettingsError('practice must be "single" or "tempo"');
	}
	if (!isValidDelay(obj.fingeringDelaySeconds)) {
		throw new SettingsError(
			`fingeringDelaySeconds must be a number from ${MIN_DELAY_SECONDS} to ${MAX_DELAY_SECONDS}`,
		);
	}
	if (!isValidDelay(obj.singleAdvanceDelaySeconds)) {
		throw new SettingsError(
			`singleAdvanceDelaySeconds must be a number from ${MIN_DELAY_SECONDS} to ${MAX_DELAY_SECONDS}`,
		);
	}
	if (typeof obj.metronome !== "boolean") {
		throw new SettingsError("metronome must be true or false");
	}
	if (!isScoring(obj.scoring)) {
		throw new SettingsError('scoring must be "live" or "after"');
	}
	if (!isValidBarsPerLine(obj.barsPerLine)) {
		throw new SettingsError(
			`barsPerLine must be a whole number from ${MIN_BARS_PER_LINE} to ${MAX_BARS_PER_LINE}`,
		);
	}
	if (typeof obj.songAbc !== "string") {
		throw new SettingsError("songAbc must be a string");
	}
	if (!isValidSongText(obj.songAbc)) {
		throw new SettingsError(
			`songAbc must be at most ${MAX_SONG_CHARS} characters`,
		);
	}
	if (!isValidSongTune(obj.songTune)) {
		throw new SettingsError("songTune must be a whole number of at least 1");
	}
	if (!isValidSongTempo(obj.songTempo)) {
		throw new SettingsError("songTempo must be null or a positive number");
	}

	for (const [field, p] of [
		["lowest", lowest],
		["highest", highest],
	] as const) {
		if (p < instrument.lowest || p > instrument.highest) {
			throw new SettingsError(
				`${field} is outside the instrument's written range`,
			);
		}
	}
	if (lowest >= highest) {
		throw new SettingsError("lowest must be below highest");
	}
	if (!obj.includeSharps && (!isNatural(lowest) || !isNatural(highest))) {
		throw new SettingsError(
			"lowest and highest must be naturals when includeSharps is false",
		);
	}
	const settings: Settings = {
		lowest,
		highest,
		includeSharps: obj.includeSharps,
		delaySeconds: obj.delaySeconds,
		autoAdvance: obj.autoAdvance,
		advanceDelaySeconds: obj.advanceDelaySeconds,
		soundEnabled: obj.soundEnabled,
		soundDelaySeconds: obj.soundDelaySeconds,
		soundDurationSeconds: obj.soundDurationSeconds,
		judgeEnabled: obj.judgeEnabled,
		smartSampling: obj.smartSampling,
		toleranceCents: obj.toleranceCents,
		mode: obj.mode,
		order: obj.order,
		scale: obj.scale,
		practice: obj.practice,
		fingeringDelaySeconds: obj.fingeringDelaySeconds,
		singleAdvanceDelaySeconds: obj.singleAdvanceDelaySeconds,
		metronome: obj.metronome,
		scoring: obj.scoring,
		barsPerLine: obj.barsPerLine,
		songAbc: obj.songAbc,
		songTune: obj.songTune,
		songTempo: obj.songTempo,
	};
	if (breaksSoundRule(settings)) {
		throw new SettingsError(
			`sound delay plus duration must not exceed advanceDelaySeconds when soundEnabled and autoAdvance are on: ${soundTooLongReason(settings)}`,
		);
	}
	return settings;
}
