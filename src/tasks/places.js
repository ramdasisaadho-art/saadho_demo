import { ARCHIVE } from './changes.js';

/** The tabs, in order: a state each, and the archive. */
export const TABS = { review: 'To review', progress: 'In progress', done: 'Done', [ARCHIVE]: 'Archive' };

export const tabOf = ({ state, isArchived }) => (isArchived ? ARCHIVE : state);

const newestFirst = (a, b) => (b.changed ?? '').localeCompare(a.changed ?? '') || a.name.localeCompare(b.name);

/** The tasks of a tab as they are listed, the newest first: [[area, tasks]]. The area with the newest is first. */
export function groupsOf(tasks, tab) {
  const here = tasks.filter((task) => tabOf(task) === tab).sort(newestFirst);
  return Object.entries(Object.groupBy(here, ({ area, wrong }) => (wrong ? 'With a mistake in it' : area || 'Other')));
}

export const addressOf = (tab, name) => `/tasks?${new URLSearchParams({ tab, ...(name && { task: name }) })}`;
