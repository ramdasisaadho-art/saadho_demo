/*
  What a change does to the tasks as the page has them: it is seen at once, before the files say so too (server/files.js does the
  same to them).
*/

export const ARCHIVE = 'archive';
/** What the button of that name writes on a task, so that who made it finds it there. */
export const LOOKS_GOOD = 'Looks good.';

/** Now, as the files say it: 2026-12-27 14:32. */
function now() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace('T', ' ');
}

export function changed(tasks, { id, task: name, to, says, unsays, title, changed: when }) {
  if (title !== undefined) {
    if (tasks.some((task) => task.title === title && task.state === 'progress' && !task.isArchived)) return tasks;
    return [...tasks, { name: id, title, state: 'progress', area: 'Your own', changed: now(), links: [], pictures: [], answers: [], words: [], feedback: says ? [{ who: 'You', when: now(), words: says }] : [] }];
  }
  return tasks.map((task) => {
    if (task.name !== name) return task;
    const last = task.feedback.at(-1);
    const isSaid = last?.who === 'You' && last.words === (says ?? unsays);
    const feedback = says && !isSaid ? [...task.feedback, { who: 'You', when: now(), words: says }] : unsays && isSaid ? task.feedback.slice(0, -1) : task.feedback;
    if (to === ARCHIVE) return { ...task, feedback, isArchived: true };
    return { ...task, feedback, isArchived: false, state: to, changed: when || (task.state === to ? task.changed : now()) };
  });
}
