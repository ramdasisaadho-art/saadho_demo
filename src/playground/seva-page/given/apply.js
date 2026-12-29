import { parse } from 'yaml';
import applyWords from '/content/forms/seva-apply.yaml?raw';
import sharedWords from '/content/forms/shared.yaml?raw';
import { formFor } from '#sections/Roles/formFor.js';

/*
  The application for a role: the site's own (content/forms/seva-apply.yaml, which says what of it is still a draft), made ready for
  <FormButton form={applyTo(role)} label={…} /> as formNamed (src/forms/formNamed.js) makes a form of a file in content/forms.
  It is one form for all roles; its head says which one it is for.
*/
const { kind: _, ...shared } = parse(sharedWords);
const { kind, ...words } = parse(applyWords);

/** The form, for any role. */
export const APPLY = { name: 'seva-apply', kind, words, shared };

/** The form for this role. */
export const applyTo = (role) => formFor(APPLY, role);
