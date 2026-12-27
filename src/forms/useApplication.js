import { draftOf } from './draftOf.js';

// before: whether they have been before, true, false, or null while they haven't said.
// part, reached: the part they are at, and the furthest they have come (ApplyPanel)
const NOTHING_YET = { part: 0, reached: 0, completed: [], before: null, intention: '' };

const drafts = {};

/** What someone has answered in the application named `form`, the same in each place of the page that opens it:
    [application, answer({ intention }), clear]. */
export function useApplication(form) {
  const [application, change] = (drafts[form] ??= draftOf(() => NOTHING_YET))();
  return [application, (answers) => change((now) => ({ ...now, ...answers })), () => change(() => NOTHING_YET)];
}
