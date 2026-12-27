import { createRef, useMemo, useState } from 'react';
import { initialPerson, PERSON_FIELDS, personAnswers, personErrors, tidyPerson, tidyPhone, withPersonField } from '#lib/person.js';
import { tidyBirth } from '#lib/birth.js';
import { usePersonDraft } from './usePersonDraft.js';

/** The person's details in one panel. What is written is shared by every form on the page; each
    panel only shows what is missing once its own button has been pressed.
    asks: what this one asks for, always the same list (PersonFields) */
export function usePersonFields(asks = PERSON_FIELDS) {
  const [values, setValues] = usePersonDraft();
  const fields = useMemo(() => Object.fromEntries(asks.map((key) => [key, createRef()])), [asks]);
  const [attempted, setAttempted] = useState(false);
  const errors = attempted ? personErrors(tidyPerson(values), asks) : {};

  function validate() {
    const person = tidyPerson(values);
    setValues(() => person);
    setAttempted(true);
    const invalid = personErrors(person, asks);
    const first = asks.find((key) => invalid[key]);
    if (first) {
      fields[first].current.focus();
      return null;
    }
    return personAnswers(person, asks);
  }

  return {
    asks, fields, values, errors, validate,
    resetErrors: () => setAttempted(false),
    /** Empties them, for the next person. */
    clear: () => {
      setValues(initialPerson);
      setAttempted(false);
    },
    onChange: (key, value) => setValues((person) => withPersonField(person, key, value)),
    onPhoneBlur: () => setValues(tidyPhone),
    onBirthBlur: () => setValues((person) => ({ ...person, birth: tidyBirth(person.birth) })),
  };
}
