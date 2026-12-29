import { PERSON_FIELDS } from '#lib/person.js';
import { PersonControl } from './PersonControl.jsx';
import './person-fields.css';

/**
 * asks: what it asks for, in that order (lib/person.js)
 * The rest is usePersonFields' (PersonControl draws each one), and the words: content (content/forms/shared.yaml, `fields`)
 */
export function PersonFields({ id, content, asks = PERSON_FIELDS, hidden, ...control }) {
  return (
    <fieldset className="person-fields" hidden={hidden}>
      {asks.map((key) => (
        <PersonControl key={key} id={id} field={key} content={content} {...control} />
      ))}
    </fieldset>
  );
}
