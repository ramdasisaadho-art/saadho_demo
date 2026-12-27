import { createRef, useImperativeHandle, useMemo } from 'react';
import { birthFault } from '#lib/birth.js';
import './birth-field.css';

const PARTS = [
  { part: 'day', autoComplete: 'bday-day', maxLength: 2 },
  // No month is typed longer than September
  { part: 'month', autoComplete: 'bday-month', maxLength: 9 },
  { part: 'year', autoComplete: 'bday-year', maxLength: 4 },
];

/**
 * A date of birth, typed: day, month and year on the one line of its field, each with its name in its place until it is
 * there. A phone brings the keyboard of figures. The month is said as a word once it is written (tidyBirth, on blur), so
 * it is never taken for the day; it can be typed as one too. Nobody is moved on from one part to the next: that
 * startles those who don't look up, and who corrects one would be sent away from it.
 *
 * value: { day, month, year } (lib/birth.js);  words: the three names;  ref: focus() goes to the part that isn't right yet
 */
export function BirthField({ id, ref, label, words, value, error, onChange, onBlur }) {
  const inputs = useMemo(() => Object.fromEntries(PARTS.map(({ part }) => [part, createRef()])), []);
  const fault = error && birthFault(value)?.part;
  useImperativeHandle(ref, () => ({
    focus: (options) => inputs[birthFault(value)?.part ?? 'day'].current.focus(options),
  }), [inputs, value]);

  return (
    <span className="birth-field" role="group" aria-label={label}>
      {PARTS.map(({ part, ...attributes }) => (
        <span className="birth-field__part" key={part}>
          <input
            {...attributes}
            id={part === 'day' ? id : `${id}-${part}`}
            ref={inputs[part]}
            name={`birth-${part}`}
            inputMode="numeric"
            enterKeyHint="next"
            placeholder={words[part]}
            aria-label={words[part]}
            aria-describedby={`${id}-error`}
            aria-invalid={part === fault}
            aria-required
            value={value[part]}
            onChange={(e) => onChange({ ...value, [part]: e.target.value })}
            // A month that is there gives way to what is typed next
            onFocus={part === 'month' ? (e) => e.target.select() : undefined}
            onBlur={onBlur}
          />
        </span>
      ))}
    </span>
  );
}
