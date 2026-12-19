import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import alto from "../../data/instruments/ocarina-12-taiwanese.json";
import {
	AUTO_ADVANCE_RETRY_NOTE,
	applyAdvanceDelayInput,
	applyBarsPerLineInput,
	applyDelayInput,
	applyFingeringDelayInput,
	applyModeInput,
	applyOrderInput,
	applyPracticeInput,
	applyScaleInput,
	applyScoringInput,
	applySingleAdvanceDelayInput,
	applyToleranceInput,
	autoAdvanceNote,
	cardsSummary,
	editTiming,
	HELP_LINES,
	type HelpControl,
	helpId,
	highestOptions,
	judgeCheckboxShown,
	lowestOptions,
	MODE_DESCRIPTIONS,
	MODE_LABELS,
	metronomeShown,
	ORDER_DESCRIPTIONS,
	ORDER_LABELS,
	PRACTICE_DESCRIPTIONS,
	PRACTICE_LABELS,
	rangeShown,
	SCALE_LABELS,
	SCORING_DESCRIPTIONS,
	SCORING_LABELS,
	SINGLE_ADVANCE_NOTE,
	scaleOptionLabel,
	scaleShown,
	scoringShown,
	settingsSections,
	singleAdvanceDisabled,
	singleNoteSummary,
	smartSamplingDisabled,
	smartSamplingNote,
	smartSamplingShown,
	soundSummary,
} from "../../src/app/settings-form";
import { loadInstrument } from "../../src/core/instrument";
import {
	formatPitch,
	isNatural,
	type Pitch,
	parsePitch,
} from "../../src/core/pitch";
import type { Settings } from "../../src/core/settings";

const instrument = loadInstrument(alto);

function settings(
	lowest: string,
	highest: string,
	includeSharps = true,
): Settings {
	return {
		lowest: parsePitch(lowest) as Pitch,
		highest: parsePitch(highest) as Pitch,
		includeSharps,
		delaySeconds: 3,
		autoAdvance: true,
		advanceDelaySeconds: 3,
		soundEnabled: false,
		soundDelaySeconds: 0.5,
		soundDurationSeconds: 1.5,
		judgeEnabled: false,
		smartSampling: false,
		toleranceCents: 40,
		mode: "flashcards",
		order: "random",
		scale: "c-major",
		practice: "single",
		fingeringDelaySeconds: 3,
		singleAdvanceDelaySeconds: 3,
		metronome: false,
		scoring: "live",
		barsPerLine: 2,
		songAbc: "",
		songTune: 1,
		songTempo: null,
	};
}

const names = (ps: Pitch[]) => ps.map(formatPitch);

describe("autoAdvanceNote (F18-S03 AC10)", () => {
	test("shows the retry note with judging on, none with it off", () => {
		const base = settings("A3", "F5");
		expect(AUTO_ADVANCE_RETRY_NOTE).toBe(
			"Off: keep playing a missed note until it is right",
		);
		expect(autoAdvanceNote({ ...base, judgeEnabled: true })).toBe(
			AUTO_ADVANCE_RETRY_NOTE,
		);
		expect(autoAdvanceNote({ ...base, judgeEnabled: false })).toBeNull();
	});
});

describe("pickers", () => {
	test("the full range is on offer around the default bounds", () => {
		const s = settings("A3", "F5");
		expect(lowestOptions(instrument, s)[0]).toBe(instrument.lowest);
		expect(names(lowestOptions(instrument, s)).at(-1)).toBe("E5");
		expect(names(highestOptions(instrument, s))[0]).toBe("A♯3");
		expect(highestOptions(instrument, s).at(-1)).toBe(instrument.highest);
		expect(lowestOptions(instrument, s)).toHaveLength(
			instrument.highest - instrument.lowest,
		);
	});

	test("lowest excludes the highest and everything above it", () => {
		const options = names(lowestOptions(instrument, settings("A3", "C4")));
		expect(options).toEqual(["A3", "A♯3", "B3"]);
	});

	test("highest excludes the lowest and everything below it", () => {
		const options = names(highestOptions(instrument, settings("D5", "F5")));
		expect(options).toEqual(["D♯5", "E5", "F5"]);
	});

	test("sharps off offers naturals only", () => {
		const s = settings("C4", "E5", false);
		for (const p of [
			...lowestOptions(instrument, s),
			...highestOptions(instrument, s),
		]) {
			expect(isNatural(p)).toBe(true);
		}
		expect(names(lowestOptions(instrument, s)).slice(0, 3)).toEqual([
			"A3",
			"B3",
			"C4",
		]);
	});
});

describe("applyDelayInput", () => {
	const start = settings("A3", "F5");
	test("accepts 0.5 and 30", () => {
		expect(applyDelayInput(start, 0.5).delaySeconds).toBe(0.5);
		expect(applyDelayInput(start, 30).delaySeconds).toBe(30);
	});
	test("rejects 0.4, 30.5 and NaN by returning the settings unchanged", () => {
		for (const v of [0.4, 30.5, Number.NaN]) {
			expect(applyDelayInput(start, v)).toBe(start);
		}
	});
});

describe("applyAdvanceDelayInput", () => {
	const start = settings("A3", "F5");
	test("accepts 0.5 and 30 and leaves the reveal delay alone", () => {
		for (const v of [0.5, 30]) {
			const result = applyAdvanceDelayInput(start, v);
			expect(result.advanceDelaySeconds).toBe(v);
			expect(result.delaySeconds).toBe(start.delaySeconds);
		}
	});
	test("rejects 0.4, 30.5 and NaN by returning the settings unchanged", () => {
		for (const v of [0.4, 30.5, Number.NaN]) {
			expect(applyAdvanceDelayInput(start, v)).toBe(start);
		}
	});
});

describe("cardsSummary", () => {
	test("default settings", () => {
		expect(cardsSummary(settings("A3", "F5"))).toBe(
			"A3 to F5, sharps and flats, reveal 3 s, advance 3 s",
		);
	});
	test("sharps off says naturals", () => {
		expect(cardsSummary(settings("A3", "F5", false))).toBe(
			"A3 to F5, naturals, reveal 3 s, advance 3 s",
		);
	});
	test("auto-advance off says advance off", () => {
		const s = { ...settings("A3", "F5"), autoAdvance: false };
		expect(cardsSummary(s)).toBe(
			"A3 to F5, sharps and flats, reveal 3 s, advance off",
		);
	});
	test("half-second delays", () => {
		const s = {
			...settings("C4", "E5"),
			delaySeconds: 0.5,
			advanceDelaySeconds: 2.5,
		};
		expect(cardsSummary(s)).toBe(
			"C4 to E5, sharps and flats, reveal 0.5 s, advance 2.5 s",
		);
	});
});

describe("soundSummary", () => {
	test("on shows the delay and duration", () => {
		const s = { ...settings("A3", "F5"), soundEnabled: true };
		expect(soundSummary(s)).toBe("on, after 0.5 s, for 1.5 s");
	});
	test("off says off", () => {
		expect(soundSummary(settings("A3", "F5"))).toBe("off");
	});
});

describe("applyBarsPerLineInput", () => {
	const base = settings("A3", "F5");
	test("accepts 1 to 4", () => {
		for (const v of [1, 2, 3, 4]) {
			expect(applyBarsPerLineInput(base, v)).toEqual({
				...base,
				barsPerLine: v,
			});
		}
	});
	test("rejects 0, 5, 1.5 and NaN by returning the settings unchanged", () => {
		for (const v of [0, 5, 1.5, Number.NaN]) {
			expect(applyBarsPerLineInput(base, v)).toBe(base);
		}
	});
});

describe("applyToleranceInput", () => {
	const base = settings("A3", "F5");
	test("accepts 10, 45 and values between, leaving the rest alone", () => {
		for (const v of [10, 25, 45]) {
			expect(applyToleranceInput(base, v)).toEqual({
				...base,
				toleranceCents: v,
			});
		}
	});
	test("rejects 9.9, 45.1, NaN and Infinity by returning the settings unchanged", () => {
		for (const v of [9.9, 45.1, Number.NaN, Infinity]) {
			expect(applyToleranceInput(base, v)).toBe(base);
		}
	});
});

describe("editTiming", () => {
	const on: Settings = { ...settings("A3", "F5"), soundEnabled: true };
	const reason =
		"The sound delay plus the sound duration must not exceed the advance delay.";

	test("out of bounds or not finite is unchanged with no message", () => {
		const cases: [Parameters<typeof editTiming>[1], number][] = [
			["soundDelaySeconds", -0.5],
			["soundDelaySeconds", 30.5],
			["soundDurationSeconds", 0.4],
			["soundDurationSeconds", 31],
			["advanceDelaySeconds", 0.4],
			["advanceDelaySeconds", Number.NaN],
		];
		for (const [field, value] of cases) {
			expect(editTiming(on, field, value)).toEqual({
				settings: on,
				rejected: null,
			});
		}
	});

	test("an edit of each field over the sum is rejected with the message", () => {
		const tight = { ...on, advanceDelaySeconds: 2 };
		for (const [field, value] of [
			["advanceDelaySeconds", 1.5],
			["soundDelaySeconds", 1],
			["soundDurationSeconds", 2],
		] as const) {
			expect(editTiming(tight, field, value)).toEqual({
				settings: tight,
				rejected: reason,
			});
		}
	});

	test("an edit with the sum equal to the advance delay is accepted", () => {
		const result = editTiming(on, "advanceDelaySeconds", 2);
		expect(result.rejected).toBeNull();
		expect(result.settings.advanceDelaySeconds).toBe(2);
	});

	test("edits are free with play note off and with auto-advance off", () => {
		for (const off of [{ soundEnabled: false }, { autoAdvance: false }]) {
			const s = { ...on, ...off };
			expect(editTiming(s, "advanceDelaySeconds", 0.5)).toMatchObject({
				rejected: null,
				settings: { advanceDelaySeconds: 0.5 },
			});
			expect(editTiming(s, "soundDurationSeconds", 30)).toMatchObject({
				rejected: null,
				settings: { soundDurationSeconds: 30 },
			});
		}
	});
});

describe("smart sampling control (F06-S02 AC4, AC5)", () => {
	const base = settings("A3", "F5");

	test("disabled only while judging is off, whatever the mode", () => {
		for (const judgeEnabled of [false, true]) {
			for (const mode of ["flashcards", "song"] as const) {
				expect(smartSamplingDisabled({ ...base, judgeEnabled, mode })).toBe(
					!judgeEnabled,
				);
			}
		}
	});

	test("the note shows only while judging is off", () => {
		expect(smartSamplingNote({ ...base, judgeEnabled: false })).toBe(
			"Needs Judge my playing",
		);
		expect(smartSamplingNote({ ...base, judgeEnabled: true })).toBeNull();
		expect(
			smartSamplingNote({ ...base, judgeEnabled: true, mode: "song" }),
		).toBeNull();
	});

	test("the value is kept whatever the state", () => {
		const s = { ...base, smartSampling: true, judgeEnabled: false };
		expect(smartSamplingDisabled(s)).toBe(true);
		expect(s.smartSampling).toBe(true);
	});
});

describe("scoring list (F12-S01)", () => {
	const base = settings("A3", "F5");
	const all: Settings = {
		...base,
		mode: "song",
		practice: "tempo",
		judgeEnabled: true,
	};

	test("the labels", () => {
		expect(SCORING_LABELS).toEqual({
			live: "Live feedback",
			after: "After the song",
		});
	});

	test("shown only in Tempo with judging on, its value kept when hidden (F20-S05 AC1, AC2)", () => {
		expect(scoringShown(all)).toBe(true);
		const s = { ...all, scoring: "after" as const, judgeEnabled: false };
		expect(scoringShown(s)).toBe(false);
		expect(s.scoring).toBe("after");
		expect(scoringShown({ ...all, practice: "single" })).toBe(false);
		expect(scoringShown({ ...all, mode: "flashcards" })).toBe(false);
		expect(scoringShown({ ...all, mode: "tuner" })).toBe(false);
	});

	test("descriptions have the labels' keys in order, with the design's text (F20-S05 AC1)", () => {
		expect(Object.keys(SCORING_DESCRIPTIONS)).toEqual(
			Object.keys(SCORING_LABELS),
		);
		expect(SCORING_DESCRIPTIONS).toEqual({
			live: "Colours each note as you play.",
			after: "Keeps the view clean and scores at the end.",
		});
	});

	test("a choice is applied, anything else ignored", () => {
		expect(applyScoringInput(all, "after")).toEqual({
			...all,
			scoring: "after",
		});
		expect(applyScoringInput({ ...all, scoring: "after" }, "live")).toEqual(
			all,
		);
		for (const v of ["", "Live", "both"]) {
			expect(applyScoringInput(all, v)).toBe(all);
		}
	});
});

describe("mode and practice (F16-S01)", () => {
	const base = settings("A3", "F5");

	test("the labels", () => {
		expect(MODE_LABELS).toEqual({
			flashcards: "Flashcards",
			song: "Song",
			tuner: "Tuner",
		});
		expect(Object.keys(MODE_LABELS)).toEqual(["flashcards", "song", "tuner"]);
		expect(PRACTICE_LABELS).toEqual({ single: "Single note", tempo: "Tempo" });
	});

	// F20-S06 dropped the Microphone and Tempo sections: their settings are at the top.
	test("sections by mode and practice, the first one opens (F20-S06 AC4, AC5)", () => {
		expect(settingsSections({ ...base, mode: "flashcards" })).toEqual([
			"cards",
			"sound",
		]);
		expect(
			settingsSections({ ...base, mode: "song", practice: "single" }),
		).toEqual(["song", "single"]);
		expect(
			settingsSections({ ...base, mode: "song", practice: "tempo" }),
		).toEqual(["song"]);
		expect(settingsSections({ ...base, mode: "tuner" })).toEqual([]);
	});

	test("Metronome shows only in Song's Tempo, its value kept when hidden (F20-S06 AC3)", () => {
		const s = { ...base, metronome: true };
		expect(metronomeShown({ ...s, mode: "song", practice: "tempo" })).toBe(
			true,
		);
		expect(metronomeShown({ ...s, mode: "song", practice: "single" })).toBe(
			false,
		);
		expect(
			metronomeShown({ ...s, mode: "flashcards", practice: "tempo" }),
		).toBe(false);
		expect(metronomeShown({ ...s, mode: "tuner", practice: "tempo" })).toBe(
			false,
		);
		expect(s.metronome).toBe(true);
	});

	test("the judge checkbox is hidden only in Tuner (F19-S01 AC2)", () => {
		expect(judgeCheckboxShown({ ...base, mode: "flashcards" })).toBe(true);
		expect(judgeCheckboxShown({ ...base, mode: "song" })).toBe(true);
		expect(judgeCheckboxShown({ ...base, mode: "tuner" })).toBe(false);
	});

	test("the mode input takes tuner, and switching to Tuner and back keeps every field (F19-S01 AC2)", () => {
		expect(applyModeInput(base, "tuner")).toEqual({ ...base, mode: "tuner" });
		for (const start of ["flashcards", "song"] as const) {
			const s = {
				...base,
				mode: start,
				delaySeconds: 7,
				fingeringDelaySeconds: 5,
				judgeEnabled: true,
				toleranceCents: 25,
			};
			expect(applyModeInput(applyModeInput(s, "tuner"), start)).toEqual(s);
		}
	});

	test("the mode and practice inputs apply a choice and ignore anything else", () => {
		expect(applyModeInput(base, "song")).toEqual({ ...base, mode: "song" });
		expect(applyPracticeInput(base, "tempo")).toEqual({
			...base,
			practice: "tempo",
		});
		for (const v of ["", "Song", "both"]) {
			expect(applyModeInput(base, v)).toBe(base);
			expect(applyPracticeInput(base, v)).toBe(base);
		}
	});

	test("switching and back keeps the hidden values (AC7)", () => {
		const s = { ...base, delaySeconds: 7, fingeringDelaySeconds: 5 };
		const back = applyModeInput(applyModeInput(s, "song"), "flashcards");
		expect(back).toEqual(s);
		expect(
			applyPracticeInput(applyPracticeInput(s, "tempo"), "single"),
		).toEqual(s);
	});

	test("the two delay inputs take 0.5 to 30 and ignore the rest (AC4)", () => {
		for (const [apply, field] of [
			[applyFingeringDelayInput, "fingeringDelaySeconds"],
			[applySingleAdvanceDelayInput, "singleAdvanceDelaySeconds"],
		] as const) {
			expect(apply(base, 0.5)).toMatchObject({ [field]: 0.5 });
			expect(apply(base, 30)).toMatchObject({ [field]: 30 });
			for (const v of [0.4, 30.5, Number.NaN, Number.POSITIVE_INFINITY]) {
				expect(apply(base, v)).toBe(base);
			}
		}
	});

	test("the advance delay is greyed out while judging, with its note (AC5)", () => {
		expect(singleAdvanceDisabled({ ...base, judgeEnabled: true })).toBe(true);
		expect(singleAdvanceDisabled({ ...base, judgeEnabled: false })).toBe(false);
		expect(SINGLE_ADVANCE_NOTE).toBe("Used with the microphone off");
	});

	test("the Single note summary names no practice (F20-S01 AC6)", () => {
		expect(singleNoteSummary({ ...base, practice: "single" })).toBe(
			"fingering 3 s, advance 3 s",
		);
	});
});

describe("described choices (F20-S01)", () => {
	const base = settings("A3", "F5");

	test("descriptions have the labels' keys in order, with the design's text", () => {
		expect(Object.keys(MODE_DESCRIPTIONS)).toEqual(Object.keys(MODE_LABELS));
		expect(Object.keys(PRACTICE_DESCRIPTIONS)).toEqual(
			Object.keys(PRACTICE_LABELS),
		);
		expect(MODE_DESCRIPTIONS).toEqual({
			flashcards:
				"A note appears on the staff. Play it, then see its name and fingering.",
			song: "Play a whole tune from sheet music, note by note or in time.",
			tuner: "Play any note to see which note it is and how in tune it is.",
		});
		expect(PRACTICE_DESCRIPTIONS).toEqual({
			single:
				"No clock. Each note waits for you, and its fingering shows if you need it.",
			tempo:
				"Play in time as the play head moves at the tune's tempo, and get a score.",
		});
	});
});

describe("help lines (F20-S03)", () => {
	const controls = Object.keys(HELP_LINES) as HelpControl[];

	// F20-S05 moved Scoring's help line into the Scoring set's descriptions.
	test("thirteen controls with the design's text (AC1, AC2)", () => {
		expect(HELP_LINES).toEqual({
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
		});
		expect(controls).toHaveLength(13);
	});

	test("ids are unique and no help line is for lowest, highest, sharps or the song text (AC4)", () => {
		const ids = controls.map(helpId);
		expect(new Set(ids).size).toBe(ids.length);
		expect(helpId("tolerance")).toBe("help-tolerance");
		for (const control of controls) {
			expect(control).not.toMatch(/lowest|highest|sharps|song(Text|Abc)/i);
		}
	});

	test("Settings.tsx renders each help line and links it, with no title attribute (AC1, AC2, AC5)", () => {
		const source = readFileSync(
			new URL("../../src/app/Settings.tsx", import.meta.url),
			"utf8",
		);
		for (const control of controls) {
			expect(source, control).toContain(`<Help control="${control}" />`);
			expect(source, control).toContain(
				`aria-describedby={helpId("${control}")}`,
			);
		}
		expect(source).not.toContain('helpId("scoring")');
		// `<Section title=…>` is a prop, not the tooltip attribute.
		expect(source.replace(/<Section\s+title=/g, "<Section ")).not.toMatch(
			/\btitle=/,
		);
	});
});

describe("Order set (F21-S01)", () => {
	const base = settings("A3", "F5");

	test("labels and descriptions share their keys, with the proposed text (AC1)", () => {
		expect(ORDER_LABELS).toEqual({
			random: "Random",
			"up-down": "Up and down",
			scale: "Scale",
		});
		expect(Object.keys(ORDER_DESCRIPTIONS)).toEqual(Object.keys(ORDER_LABELS));
		expect(ORDER_DESCRIPTIONS).toEqual({
			random: "Notes from your range in no fixed order.",
			"up-down":
				"Every note in your range, from the lowest to the highest and back.",
			scale: "One octave of a scale, up and back, with its key signature.",
		});
	});

	test("applyOrderInput sets an order and ignores anything else (AC1)", () => {
		expect(applyOrderInput(base, "up-down").order).toBe("up-down");
		expect(applyOrderInput({ ...base, order: "up-down" }, "random").order).toBe(
			"random",
		);
		expect(applyOrderInput(base, "spiral")).toBe(base);
	});

	test("smart sampling shows only with Random, its value kept when hidden (AC7)", () => {
		const on = { ...base, smartSampling: true };
		expect(smartSamplingShown({ ...on, order: "random" })).toBe(true);
		expect(smartSamplingShown({ ...on, order: "up-down" })).toBe(false);
		expect(applyOrderInput(on, "up-down").smartSampling).toBe(true);
	});
});

describe("Scale list (F21-S02)", () => {
	const base = settings("A3", "F5");

	test("labels and option labels (AC2)", () => {
		expect(SCALE_LABELS).toEqual({
			"c-major": "C major",
			"a-minor": "A minor",
			"f-major": "F major",
			"d-minor": "D minor",
			"d-major": "D major",
			"e-minor": "E minor",
		});
		expect(scaleOptionLabel("c-major")).toBe("C major (C4 to C5)");
		expect(scaleOptionLabel("a-minor")).toBe("A minor (A3 to A4)");
		expect(scaleOptionLabel("f-major")).toBe("F major (F4 to F5)");
		expect(scaleOptionLabel("d-minor")).toBe("D minor (D4 to D5)");
		expect(scaleOptionLabel("d-major")).toBe("D major (D4 to D5)");
		expect(scaleOptionLabel("e-minor")).toBe("E minor (E4 to E5)");
	});

	test("applyScaleInput sets a scale and ignores anything else", () => {
		expect(applyScaleInput(base, "e-minor").scale).toBe("e-minor");
		expect(applyScaleInput(base, "g-major")).toBe(base);
	});

	test("the list shows only in Flashcards with Scale (AC2)", () => {
		expect(scaleShown({ ...base, order: "scale" })).toBe(true);
		expect(scaleShown({ ...base, order: "up-down" })).toBe(false);
		expect(scaleShown({ ...base, order: "random" })).toBe(false);
		expect(scaleShown({ ...base, order: "scale", mode: "song" })).toBe(false);
	});

	test("the range and sharps are hidden with Scale, their values kept (AC5)", () => {
		expect(rangeShown({ ...base, order: "random" })).toBe(true);
		expect(rangeShown({ ...base, order: "up-down" })).toBe(true);
		const scale = applyOrderInput(base, "scale");
		expect(rangeShown(scale)).toBe(false);
		expect(scale.lowest).toBe(base.lowest);
		expect(scale.highest).toBe(base.highest);
		expect(scale.includeSharps).toBe(base.includeSharps);
	});

	test("the Cards summary leaves out the range and sharps while hidden", () => {
		expect(cardsSummary({ ...base, order: "random" })).toContain("A3 to F5");
		const summary = cardsSummary({ ...base, order: "scale" });
		expect(summary).not.toContain("A3");
		expect(summary).not.toContain("sharps");
		expect(summary.startsWith("reveal")).toBe(true);
	});
});
