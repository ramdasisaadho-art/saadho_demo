import { memo } from 'react';
import { COUNTRIES, DIAL } from '#lib/countries.js';
import { cx } from '#lib/cx.js';
import { PERSON_FIELDS } from '#lib/person.js';
import { BirthField } from './BirthField.jsx';
import { FieldChevron, InkField } from './InkField.jsx';
import './person-fields.css';

const FIELD_ATTRIBUTES = {
  name: { autoComplete: 'name', autoCapitalize: 'words', enterKeyHint: 'next' },
  email: { type: 'email', inputMode: 'email', autoComplete: 'email', enterKeyHint: 'next' },
  phone: { type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', enterKeyHint: 'next' },
  city: { autoComplete: 'address-level2', autoCapitalize: 'words', enterKeyHint: 'done' },
};

const CountryOptions = memo(function CountryOptions({ withDial }) {
  return COUNTRIES.map(({ iso, name, dial }) => <option key={iso} value={iso}>{withDial ? `${name} +${dial}` : name}</option>);
});

/**
 * asks: what it asks for, in that order (lib/person.js); with `birth` among it, the rows lie a little closer
 * The rest is usePersonFields', and the words: content (content/forms/shared.yaml, `fields`)
 */
export function PersonFields({ id, content, asks = PERSON_FIELDS, fields, values, errors, onChange, onPhoneBlur, onBirthBlur, first, hidden }) {
  const many = asks.length > PERSON_FIELDS.length;
  return (
    <fieldset className={cx('person-fields', many && 'person-fields--many')} hidden={hidden}>
      {asks.map((key) => {
        const fieldId = `${id}-${key}`;
        const { label, missing, invalid, ...parts } = content[key];
        const messages = { missing, ...(invalid && { invalid }) };
        const error = messages[errors[key]];
        const control = {
          id: fieldId,
          ref: fields[key],
          name: key,
          'data-carry': key,
          value: values[key],
          onChange: (e) => onChange(key, e.target.value),
          'aria-describedby': `${fieldId}-error`,
          'aria-invalid': Boolean(error),
          'aria-required': true,
          'data-first': first && key === 'name' ? '' : undefined,
        };
        return (
          <InkField key={key} id={fieldId} name={key} label={label} messages={messages} error={error} half={key === 'city' || key === 'country'} slim={many}>
            {key === 'phone' && (
              <span className="hp-dial">
                <span aria-hidden="true">+{DIAL[values.dial]}</span>
                <FieldChevron />
                <select
                  name="dial"
                  aria-label={content.dial}
                  value={values.dial}
                  onChange={(e) => onChange('dial', e.target.value)}
                >
                  <CountryOptions withDial />
                </select>
              </span>
            )}
            {key === 'birth' ? (
              <BirthField
                id={fieldId}
                ref={fields.birth}
                label={label}
                words={parts}
                value={values.birth}
                error={error}
                onChange={(birth) => onChange('birth', birth)}
                onBlur={onBirthBlur}
              />
            ) : key === 'country' ? (
              <>
                <select {...control} autoComplete="country">
                  <option value="" hidden />
                  <CountryOptions />
                </select>
                <FieldChevron />
              </>
            ) : (
              <input {...control} {...FIELD_ATTRIBUTES[key]} onBlur={key === 'phone' ? onPhoneBlur : undefined} />
            )}
          </InkField>
        );
      })}
    </fieldset>
  );
}
