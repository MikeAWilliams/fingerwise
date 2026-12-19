import { Fragment, type JSX } from "preact";
import { useRef, useState } from "preact/hooks";
import { type AbcProblem, loadAbcFile, parseAbc } from "../abc";
import { SCALE_IDS } from "../core/drill";
import type { Instrument } from "../core/instrument";
import { formatPitch, type Pitch } from "../core/pitch";
import {
	canTurnAutoAdvanceOn,
	canTurnSharpsOff,
	canTurnSoundOn,
	MAX_BARS_PER_LINE,
	MAX_DELAY_SECONDS,
	MAX_TOLERANCE_CENTS,
	MIN_BARS_PER_LINE,
	MIN_DELAY_SECONDS,
	MIN_SOUND_DELAY_SECONDS,
	MIN_SOUND_DURATION_SECONDS,
	MIN_TOLERANCE_CENTS,
	type Settings as SettingsValue,
	setAutoAdvance,
	setIncludeSharps,
	setSoundEnabled,
	soundTooLongReason,
} from "../core/settings";
import { ChoiceSet } from "./ChoiceSet";
import { pickTextFile } from "./file-picker";
import { JUDGE_UNAVAILABLE, judgeHelp, TUNER_HELP } from "./judge-text";
import { Section } from "./Section";
import {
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
	RESET_CONFIRM,
	rangeShown,
	SCORING_DESCRIPTIONS,
	SCORING_LABELS,
	type SettingsSection,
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
	type TimingField,
} from "./settings-form";
import {
	applySongText,
	chosenTune,
	FILE_UNREADABLE,
	FIRST_TUNE_TOO_LONG,
	fileCutMessage,
	isEmptySong,
	NO_TEMPO_NOTE,
	NO_TUNE_IN_FILE,
	problemLine,
	SONG_EXAMPLE,
	type SongState,
	songSectionSummary,
} from "./song-form";

interface SettingsProps {
	instrument: Instrument;
	settings: SettingsValue;
	onChange: (settings: SettingsValue) => void;
	onClose: () => void;
	/** The microphone was denied or missing; shown in the microphone group at the top. */
	judgeUnavailable?: boolean;
	/** The song the app holds and the problems of the saved text, from the load-time parse. */
	songState: SongState;
	/** The player confirmed the reset: clear the scores. Settings are not touched. */
	onResetProgress: () => void;
	/** A passing or emptied text replaces the app's song; a failing text does not call it. */
	onSong: (state: SongState) => void;
}

/** A control's help line, always shown, linked from the control by `aria-describedby`. */
function Help({ control }: { control: HelpControl }) {
	return (
		<p class="settings-note" id={helpId(control)}>
			{HELP_LINES[control]}
		</p>
	);
}

export function Settings({
	instrument,
	settings,
	onChange,
	onClose,
	judgeUnavailable = false,
	songState,
	onSong,
	onResetProgress,
}: SettingsProps) {
	// The box starts from the saved text, so reopening drops a failing one.
	const [draft, setDraft] = useState(settings.songAbc);
	const [songProblems, setSongProblems] = useState<AbcProblem[]>(
		songState.problems,
	);
	const [songSummary, setSongSummary] = useState<string | null>(
		songState.summary,
	);
	const chosen = chosenTune(songState.tunes, settings.songTune);
	const latest = useRef(settings);
	latest.current = settings;
	const edits = useRef(0);
	const editSong = (typed: string) => {
		// An emptied box loads the example at once, so there is always a song.
		const text = isEmptySong(typed) ? SONG_EXAMPLE : typed;
		setDraft(text);
		const id = ++edits.current;
		const apply = (result: Awaited<ReturnType<typeof parseAbc>> | null) => {
			// A result for an older edit is ignored.
			if (id !== edits.current) return;
			const edit = applySongText(latest.current, text, result);
			setSongProblems(edit.problems);
			if (edit.state !== undefined) {
				setSongSummary(edit.state.summary);
				onChange(edit.settings);
				onSong(edit.state);
			}
		};
		parseAbc(text, instrument).then(apply);
	};

	// What the last file load has to say; gone with the next edit or load, and with the view.
	const [fileMessage, setFileMessage] = useState<string | null>(null);
	const loadFromFile = async () => {
		setFileMessage(null);
		let file: File | null;
		let text: string;
		try {
			file = await pickTextFile();
			if (file === null) return;
			text = await file.text();
		} catch {
			setFileMessage(FILE_UNREADABLE);
			return;
		}
		const load = await loadAbcFile(text, instrument);
		if (!load.ok) {
			setFileMessage(
				load.reason === "no-tune" ? NO_TUNE_IN_FILE : FIRST_TUNE_TOO_LONG,
			);
			return;
		}
		editSong(load.text);
		if (load.cut) setFileMessage(fileCutMessage(load.loaded, load.total));
	};

	const [rejection, setRejection] = useState<{
		field: TimingField;
		message: string;
	} | null>(null);
	const sharpsLocked = settings.includeSharps && !canTurnSharpsOff(settings);
	const blocked = sharpsLocked
		? setIncludeSharps(settings, false)
		: { ok: true as const };
	const autoAdvanceLocked =
		!settings.autoAdvance && !canTurnAutoAdvanceOn(settings);
	const soundLocked = !settings.soundEnabled && !canTurnSoundOn(settings);
	const rejectionFor = (field: TimingField) =>
		rejection?.field === field ? rejection.message : null;
	const advanceRejection = rejectionFor("advanceDelaySeconds");
	const soundRejection =
		rejectionFor("soundDelaySeconds") ?? rejectionFor("soundDurationSeconds");
	const edit = (field: TimingField, value: number) => {
		const result = editTiming(settings, field, value);
		if (result.rejected !== null) {
			setRejection({ field, message: result.rejected });
		} else if (result.settings !== settings) {
			setRejection(null);
			onChange(result.settings);
		}
	};
	const modeControl = (
		<>
			<ChoiceSet
				legend="Mode"
				name="mode"
				value={settings.mode}
				labels={MODE_LABELS}
				descriptions={MODE_DESCRIPTIONS}
				onChange={(v) => onChange(applyModeInput(settings, v))}
			/>
			{settings.mode === "flashcards" && (
				<ChoiceSet
					legend="Order"
					name="order"
					value={settings.order}
					labels={ORDER_LABELS}
					descriptions={ORDER_DESCRIPTIONS}
					onChange={(v) => onChange(applyOrderInput(settings, v))}
				/>
			)}
			{scaleShown(settings) && (
				<label>
					Scale
					<select
						value={settings.scale}
						onChange={(e) =>
							onChange(applyScaleInput(settings, e.currentTarget.value))
						}
					>
						{SCALE_IDS.map((id) => (
							<option key={id} value={id}>
								{scaleOptionLabel(id)}
							</option>
						))}
					</select>
				</label>
			)}
			{settings.mode === "song" && (
				<ChoiceSet
					legend="Practice"
					name="practice"
					value={settings.practice}
					labels={PRACTICE_LABELS}
					descriptions={PRACTICE_DESCRIPTIONS}
					onChange={(v) => onChange(applyPracticeInput(settings, v))}
				/>
			)}
		</>
	);
	const toleranceControl = (
		<div class="settings-tolerance">
			<label>
				Tolerance (¢)
				<input
					type="number"
					min={MIN_TOLERANCE_CENTS}
					max={MAX_TOLERANCE_CENTS}
					step="1"
					value={settings.toleranceCents}
					aria-describedby={helpId("tolerance")}
					onInput={(e) =>
						onChange(
							applyToleranceInput(settings, e.currentTarget.valueAsNumber),
						)
					}
				/>
			</label>
			<Help control="tolerance" />
		</div>
	);
	// The microphone group: the judge checkbox, or in Tuner the Tuner line, then Tolerance.
	const micControl = (
		<div class="settings-group">
			{judgeCheckboxShown(settings) ? (
				<>
					<label>
						<input
							type="checkbox"
							checked={settings.judgeEnabled}
							aria-describedby="judge-help"
							onChange={(e) =>
								onChange({
									...settings,
									judgeEnabled: e.currentTarget.checked,
								})
							}
						/>
						Judge my playing
					</label>
					<p class="settings-note" id="judge-help">
						{judgeHelp(settings)}
					</p>
				</>
			) : (
				<p class="settings-note">{TUNER_HELP}</p>
			)}
			{judgeUnavailable && <p class="settings-note">{JUDGE_UNAVAILABLE}</p>}
			{toleranceControl}
		</div>
	);
	const scoringControl = scoringShown(settings) && (
		<ChoiceSet
			legend="Scoring"
			name="scoring"
			value={settings.scoring}
			labels={SCORING_LABELS}
			descriptions={SCORING_DESCRIPTIONS}
			onChange={(v) => onChange(applyScoringInput(settings, v))}
		/>
	);
	const metronomeControl = metronomeShown(settings) && (
		<div class="settings-group">
			<label>
				<input
					type="checkbox"
					checked={settings.metronome}
					aria-describedby={helpId("metronome")}
					onChange={(e) =>
						onChange({ ...settings, metronome: e.currentTarget.checked })
					}
				/>
				Metronome
			</label>
			<Help control="metronome" />
		</div>
	);
	const pieces: Record<SettingsSection, JSX.Element> = {
		cards: (
			<Section
				title="Cards"
				summary={cardsSummary(settings)}
				hasMessage={
					(rangeShown(settings) && !blocked.ok) ||
					autoAdvanceLocked ||
					advanceRejection !== null
				}
				initiallyOpen
			>
				{rangeShown(settings) && (
					<>
						<label>
							Lowest note
							<select
								value={settings.lowest}
								onChange={(e) =>
									onChange({
										...settings,
										lowest: Number(e.currentTarget.value) as Pitch,
									})
								}
							>
								{lowestOptions(instrument, settings).map((p) => (
									<option key={p} value={p}>
										{formatPitch(p)}
									</option>
								))}
							</select>
						</label>
						<label>
							Highest note
							<select
								value={settings.highest}
								onChange={(e) =>
									onChange({
										...settings,
										highest: Number(e.currentTarget.value) as Pitch,
									})
								}
							>
								{highestOptions(instrument, settings).map((p) => (
									<option key={p} value={p}>
										{formatPitch(p)}
									</option>
								))}
							</select>
						</label>
						<label>
							<input
								type="checkbox"
								checked={settings.includeSharps}
								disabled={sharpsLocked}
								onChange={(e) => {
									const result = setIncludeSharps(
										settings,
										e.currentTarget.checked,
									);
									if (result.ok) onChange(result.settings);
								}}
							/>
							Include sharps and flats
						</label>
						{!blocked.ok && <p class="settings-note">{blocked.reason}</p>}
					</>
				)}
				<label>
					Reveal delay (seconds)
					<input
						type="number"
						min={MIN_DELAY_SECONDS}
						max={MAX_DELAY_SECONDS}
						step="0.5"
						value={settings.delaySeconds}
						aria-describedby={helpId("revealDelay")}
						onInput={(e) =>
							onChange(applyDelayInput(settings, e.currentTarget.valueAsNumber))
						}
					/>
				</label>
				<Help control="revealDelay" />
				<label>
					<input
						type="checkbox"
						checked={settings.autoAdvance}
						aria-describedby={helpId("autoAdvance")}
						disabled={autoAdvanceLocked}
						onChange={(e) => {
							const result = setAutoAdvance(settings, e.currentTarget.checked);
							if (result.ok) onChange(result.settings);
						}}
					/>
					Auto-advance
				</label>
				<Help control="autoAdvance" />
				{autoAdvanceLocked && (
					<p class="settings-note">
						{soundTooLongReason({ ...settings, autoAdvance: true })}
					</p>
				)}
				{autoAdvanceNote(settings) !== null && (
					<p class="settings-note">{autoAdvanceNote(settings)}</p>
				)}
				<label>
					Advance delay (seconds)
					<input
						type="number"
						min={MIN_DELAY_SECONDS}
						max={MAX_DELAY_SECONDS}
						step="0.5"
						value={settings.advanceDelaySeconds}
						aria-describedby={helpId("advanceDelay")}
						onInput={(e) =>
							edit("advanceDelaySeconds", e.currentTarget.valueAsNumber)
						}
					/>
				</label>
				<Help control="advanceDelay" />
				{advanceRejection && <p class="settings-note">{advanceRejection}</p>}
				{smartSamplingShown(settings) && (
					<>
						<label>
							<input
								type="checkbox"
								checked={settings.smartSampling}
								aria-describedby={helpId("smartSampling")}
								disabled={smartSamplingDisabled(settings)}
								onChange={(e) =>
									onChange({
										...settings,
										smartSampling: e.currentTarget.checked,
									})
								}
							/>
							Use smart sampling
						</label>
						<Help control="smartSampling" />
						{smartSamplingNote(settings) !== null && (
							<p class="settings-note">{smartSamplingNote(settings)}</p>
						)}
					</>
				)}
				<button
					type="button"
					aria-describedby={helpId("resetProgress")}
					onClick={() => {
						if (window.confirm(RESET_CONFIRM)) onResetProgress();
					}}
				>
					Reset progress
				</button>
				<Help control="resetProgress" />
			</Section>
		),
		sound: (
			<Section
				title="Sound"
				summary={soundSummary(settings)}
				hasMessage={soundLocked || soundRejection !== null}
			>
				<label>
					<input
						type="checkbox"
						checked={settings.soundEnabled}
						aria-describedby={helpId("playNote")}
						disabled={soundLocked}
						onChange={(e) => {
							const result = setSoundEnabled(settings, e.currentTarget.checked);
							if (result.ok) onChange(result.settings);
						}}
					/>
					Play note
				</label>
				<Help control="playNote" />
				{soundLocked && (
					<p class="settings-note">
						{soundTooLongReason({ ...settings, soundEnabled: true })}
					</p>
				)}
				<label>
					Sound delay (seconds)
					<input
						type="number"
						min={MIN_SOUND_DELAY_SECONDS}
						max={MAX_DELAY_SECONDS}
						step="0.5"
						value={settings.soundDelaySeconds}
						aria-describedby={helpId("soundDelay")}
						disabled={!settings.soundEnabled}
						onInput={(e) =>
							edit("soundDelaySeconds", e.currentTarget.valueAsNumber)
						}
					/>
				</label>
				<Help control="soundDelay" />
				{rejectionFor("soundDelaySeconds") && (
					<p class="settings-note">{rejectionFor("soundDelaySeconds")}</p>
				)}
				<label>
					Sound duration (seconds)
					<input
						type="number"
						min={MIN_SOUND_DURATION_SECONDS}
						max={MAX_DELAY_SECONDS}
						step="0.5"
						value={settings.soundDurationSeconds}
						aria-describedby={helpId("soundDuration")}
						disabled={!settings.soundEnabled}
						onInput={(e) =>
							edit("soundDurationSeconds", e.currentTarget.valueAsNumber)
						}
					/>
				</label>
				<Help control="soundDuration" />
				{rejectionFor("soundDurationSeconds") && (
					<p class="settings-note">{rejectionFor("soundDurationSeconds")}</p>
				)}
			</Section>
		),
		song: (
			<Section
				title="Song"
				initiallyOpen
				summary={songSectionSummary(settings, songState)}
				hasMessage={songProblems.length > 0}
			>
				<label class="settings-song-text">
					Tune in ABC notation
					<textarea
						rows={8}
						value={draft}
						placeholder={SONG_EXAMPLE}
						spellcheck={false}
						autocapitalize="off"
						onInput={(e) => {
							setFileMessage(null);
							editSong(e.currentTarget.value);
						}}
					/>
				</label>
				<button
					type="button"
					class="settings-song-load"
					onClick={() => void loadFromFile()}
				>
					Load from file…
				</button>
				<p class="settings-note">
					Paste one tune with one voice and no chords. Flats are shown as
					sharps. Write and check a tune in the{" "}
					<a
						href="https://editor.drawthedots.com/"
						target="_blank"
						rel="noopener noreferrer"
					>
						online ABC editor
					</a>
					.
				</p>
				<div role="status" aria-live="polite" class="settings-song-status">
					{songProblems.length > 0 ? (
						<ul>
							{songProblems.map((problem) => (
								<li key={problemLine(problem)}>{problemLine(problem)}</li>
							))}
						</ul>
					) : (
						songSummary !== null && <p class="settings-note">{songSummary}</p>
					)}
					{chosen?.tempo === null && (
						<p class="settings-note">{NO_TEMPO_NOTE}</p>
					)}
					{fileMessage !== null && (
						<p class="settings-note settings-song-file">{fileMessage}</p>
					)}
				</div>
				<label>
					Bars per line
					<input
						type="number"
						min={MIN_BARS_PER_LINE}
						max={MAX_BARS_PER_LINE}
						step="1"
						value={settings.barsPerLine}
						aria-describedby={helpId("barsPerLine")}
						onInput={(e) =>
							onChange(
								applyBarsPerLineInput(settings, e.currentTarget.valueAsNumber),
							)
						}
					/>
				</label>
				<Help control="barsPerLine" />
			</Section>
		),
		single: (
			<Section
				title={PRACTICE_LABELS.single}
				summary={singleNoteSummary(settings)}
			>
				<label>
					Fingering delay (seconds)
					<input
						type="number"
						min={MIN_DELAY_SECONDS}
						max={MAX_DELAY_SECONDS}
						step="0.5"
						value={settings.fingeringDelaySeconds}
						aria-describedby={helpId("fingeringDelay")}
						onInput={(e) =>
							onChange(
								applyFingeringDelayInput(
									settings,
									e.currentTarget.valueAsNumber,
								),
							)
						}
					/>
				</label>
				<Help control="fingeringDelay" />
				<label>
					Advance delay (seconds)
					<input
						type="number"
						min={MIN_DELAY_SECONDS}
						max={MAX_DELAY_SECONDS}
						step="0.5"
						value={settings.singleAdvanceDelaySeconds}
						aria-describedby={helpId("singleAdvanceDelay")}
						disabled={singleAdvanceDisabled(settings)}
						onInput={(e) =>
							onChange(
								applySingleAdvanceDelayInput(
									settings,
									e.currentTarget.valueAsNumber,
								),
							)
						}
					/>
				</label>
				<Help control="singleAdvanceDelay" />
				{singleAdvanceDisabled(settings) && (
					<p class="settings-note">{SINGLE_ADVANCE_NOTE}</p>
				)}
			</Section>
		),
	};
	const sections = settingsSections(settings);
	return (
		<section class="settings">
			<h2>Settings</h2>
			<div class="settings-top">
				{modeControl}
				{micControl}
				{scoringControl}
				{metronomeControl}
			</div>
			{sections.length > 0 && (
				<div class="settings-sections">
					{sections.map((name) => (
						<Fragment key={name}>{pieces[name]}</Fragment>
					))}
				</div>
			)}
			<div class="settings-footer">
				<button type="button" onClick={onClose}>
					Close
				</button>
			</div>
		</section>
	);
}
