interface ChoiceSetProps<T extends string> {
	legend: string;
	/** The radio group's name, also the prefix of each description's id. */
	name: string;
	value: T;
	/** The choices in order, with their names. */
	labels: Record<T, string>;
	descriptions: Record<T, string>;
	onChange: (value: string) => void;
}

/** A set of radio buttons, each with its name and a line saying what it does. */
export function ChoiceSet<T extends string>({
	legend,
	name,
	value,
	labels,
	descriptions,
	onChange,
}: ChoiceSetProps<T>) {
	return (
		<fieldset class="settings-choices">
			<legend>{legend}</legend>
			{(Object.keys(labels) as T[]).map((key) => (
				<label key={key} class="settings-choice">
					<input
						type="radio"
						name={name}
						value={key}
						checked={value === key}
						aria-describedby={`${name}-${key}-desc`}
						onChange={() => onChange(key)}
					/>
					<span class="settings-choice-name">{labels[key]}</span>
					<span class="settings-note" id={`${name}-${key}-desc`}>
						{descriptions[key]}
					</span>
				</label>
			))}
		</fieldset>
	);
}
