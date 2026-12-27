import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { readLoosely, YOU, YOUR_OWN } from './form.js';

const HEADS = { progress: 'To take up', done: 'Found good', review: 'Put back to be reviewed' };

/**
 * What was said on the board and nobody has answered, in lines to be printed, for the agent that takes it up. A task is here for as long
 * as the last word in its file is the owner's; an agent's own entry under it takes it off.
 * isKnown(part): parts.js
 */
export function waitingIn(folder, isKnown) {
  const found = { progress: [], done: [], review: [] };
  const wrong = [];
  for (const file of existsSync(folder) ? readdirSync(folder).filter((name) => /^[^.].*\.md$/.test(name) && name !== 'README.md') : []) {
    // As one would open it from here; from a worktree it is elsewhere
    const near = relative('', join(folder, file));
    const path = near.startsWith('..') ? join(folder, file) : near;
    const { mistakes, ...task } = readLoosely(readFileSync(path, 'utf8'), isKnown);
    wrong.push(...[...mistakes, task.oddPart].filter(Boolean).map((one) => `${path}: ${one}`));
    const since = task.feedback.slice(task.feedback.findLastIndex(({ who }) => who !== YOU) + 1);
    // One the owner wrote down with no more than a title, or a picture
    const isNew = task.area === YOUR_OWN && !task.feedback.length;
    if (since.length || isNew) found[task.state].push({ path, ...task, since });
  }

  const lines = [];
  for (const [state, head] of Object.entries(HEADS)) {
    if (!found[state].length) continue;
    lines.push(`\n${head}\n`);
    for (const { path, title, part, ask, references, since } of found[state]) {
      lines.push(`  ${title || 'A task without a title'}   (${path})`);
      if (part) lines.push(`    Part: ${part}`);
      if (ask) lines.push(`    Asked: ${ask}`);
      if (references.length) lines.push(`    Pictures of ideas: ${references.map(({ file, says }) => join(folder, 'references', file) + (says && `, “${says}”`)).join('; ')}`);
      for (const { when, on, words } of since) lines.push(`    ${when}${on && `, on ${on}`}\n${words.split('\n').map((line) => `    > ${line}`).join('\n')}`);
      lines.push('');
    }
  }
  if (wrong.length) lines.push(`\nWith a mistake in them\n\n${wrong.map((line) => `  ${line}`).join('\n')}\n`);
  return lines.length ? lines.join('\n') : 'Nothing on the board waits for an answer.';
}
