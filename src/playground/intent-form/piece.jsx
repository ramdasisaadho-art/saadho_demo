import { useEffect, useRef } from 'react';
import { parse } from 'yaml';
import intent from '/content/forms/mahashivratri-intent.yaml?raw';
import sharedWords from '/content/forms/shared.yaml?raw';
import { MarkSetContext } from '#components/icons/markSets.js';
// Here from the start, where a page fetches it: a way is played from the first press
import '#forms/ApplyPanel.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { useApplication } from '#forms/useApplication.js';
import { usePersonDraft } from '#forms/fields/usePersonDraft.js';
import { initialPerson } from '#lib/person.js';

const { kind: _, ...shared } = parse(sharedWords);
const { kind, ...words } = parse(intent);
const FORM = { name: 'mahashivratri-intent', kind, words, shared };

// Nobody: invented
const HALF = { name: 'Mira Devi', email: 'mira@example.org' };
const MIRA = { ...HALF, phone: '98765 43210', dial: 'IN', birth: { day: '24', month: 'August', year: '1984' }, city: 'Rishikesh', country: 'IN' };
const { choices } = words.completed;
const PATH = { completed: [choices[0], choices[3]], before: true };
const INTENTION = { ...PATH, intention: 'To sit through the night in silence, and to offer what I carry at the feet of Shiva.' };

const inSheet = (what) => document.querySelector(`.hp[open] ${what}`);

/** The form with these answers in it, at this part; `sends`: its button is pressed there. Between two parts it goes as it
    does for a visitor: by its button, or by the line that opens the part again. */
function IntentForm({ part, person, answers, sends, go }) {
  const root = useRef(null);
  const now = useRef({});
  const [, writePerson] = usePersonDraft();
  const [application, answer, clear] = useApplication(FORM.name);
  // As with a mouse: what comes next isn't ringed
  const press = () => requestAnimationFrame(() => {
    const button = inSheet('.panel-action');
    button?.focus({ focusVisible: false });
    button?.click();
  });

  useEffect(() => {
    const isOpen = part !== undefined;
    writePerson(() => ({ ...initialPerson(), ...person }));
    if (!isOpen) return inSheet('.hp__close')?.click();
    now.current = { sends };
    const from = application.part;
    if (inSheet('') && part === from + 1) {
      answer(answers);
      press();
      return undefined;
    }
    if (inSheet('') && part < from) return inSheet(part ? '.apply-panel__fold ~ .apply-panel__fold' : '.apply-panel__fold').click();
    clear();
    answer({ ...answers, part, reached: part });
    if (inSheet('')) return sends && press();
    root.current.querySelector('.btn').click();
    return undefined;
  }, [part, person, answers, sends]);

  const turned = (isUp) => {
    if (isUp && now.current.sends) press();
    if (!isUp) go('closed');
  };
  return (
    <MarkSetContext value="leaf-gold">
      <div ref={root}><FormButton form={FORM} label="Submit the Form of Intent" onActiveChange={turned} /></div>
    </MarkSetContext>
  );
}

export default {
  part: ['program/form'],
  tab: 'In three parts',
  notes: 'Nine questions in three parts: who one is, one’s path, one’s intention. Press “Continue” and watch the name rise from its field to become the line at the top. A press on that line opens it again.',
  plays: ['person', 'path'],
  shows: '.btn, .hp__card',
  tile: { state: 'path', width: 900, height: 740 },
  uses: '/programs/mahashivratri',
  on: ['paper', 'sand', 'night'],
  states: {
    closed: {},
    empty: { part: 0 },
    'half filled': { part: 0, person: HALF },
    'something missing': { part: 0, person: HALF, sends: true },
    person: { part: 0, person: MIRA },
    path: { part: 1, person: MIRA, answers: PATH },
    'nothing chosen': { part: 1, person: MIRA, sends: true },
    intention: { part: 2, person: MIRA, answers: INTENTION },
    sent: { part: 2, person: MIRA, answers: INTENTION, sends: true },
  },
  ways: [['closed', 'empty'], ['person', 'path'], ['path', 'intention'], ['intention', 'person'], ['empty', 'closed']],
  screen: true,
  draw: (props) => <IntentForm {...props} />,
};
