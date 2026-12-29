import { parse } from 'yaml';
import intentWords from '/content/forms/mahashivratri-intent.yaml?raw';
import sharedWords from '/content/forms/shared.yaml?raw';

/*
  The form for a role: the words of the site's ApplyPanel (kind `apply`, src/forms/words.js), made ready for
  <FormButton form={applyTo(role)} label={…} /> as formNamed (src/forms/formNamed.js) makes a form of a file in content/forms.

  THESE WORDS ARE DRAFTS. The document has none for the form: the three questions, the note and the last words below were
  written here to try the page with, and are for the owner to change. What is not a draft: the sadhanas to choose from, and
  the small words between the parts (continue, edit, part, send), which are the Form of Intent's, approved on 28 December 2026.

  The form is one, named `seva-apply` (src/forms/send.js says where its answers go); what is asked is the same of every role, and the
  panel's head says which one it is for: its title the role, its byline the department and the place.
*/
const { kind: _, ...shared } = parse(sharedWords);
const { kind, completed, continue: next, edit, part, send } = parse(intentWords);

/** The form for this role. */
export function applyTo(role) {
  return {
    name: 'seva-apply',
    kind,
    words: {
      title: role.title,
      byline: `${role.department} · ${role.place}`,
      // Draft
      note: 'This application is for one person, and for this one role. If you would like to offer seva in another way too, please send a separate application. The Saadho team will read yours and write to you.',
      // Draft question; the choices are the Form of Intent's own
      completed,
      // Draft
      before: { question: 'Have you offered seva with Saadho before?', yes: 'Yes', no: 'No' },
      // Draft
      intention: { question: 'What draws you to this seva?', placeholder: 'In your own words', missing: 'Please write what draws you' },
      continue: next,
      edit,
      part,
      send,
      // Draft
      done: { emblem: 'seva', title: 'Your application is on its way to the Saadho team', text: 'Thank you for offering your seva. The team will read it, and write to you about the next step.' },
    },
    shared,
  };
}
