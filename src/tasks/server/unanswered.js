import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { tasksFolder } from './folder.js';
import { readForm, YOU, YOUR_OWN } from './form.js';

/*
  `make tasks`: what was said on the board and nobody has answered, for the agent that takes it up. A task is here for as long as the last
  word in its file is the owner's; an agent's own entry under it takes it off.
*/

const FOLDER = tasksFolder(process.cwd());
const HEADS = { progress: 'To take up', done: 'Found good', review: 'Put back to be reviewed' };

const found = { progress: [], done: [], review: [] };
const wrong = [];
for (const file of existsSync(FOLDER) ? readdirSync(FOLDER).filter((name) => /^[^.].*\.md$/.test(name) && name !== 'README.md') : []) {
  // As one would open it from here; from a worktree it is elsewhere
  const near = relative('', join(FOLDER, file));
  const path = near.startsWith('..') ? join(FOLDER, file) : near;
  try {
    const task = readForm(readFileSync(path, 'utf8'));
    const since = task.feedback.slice(task.feedback.findLastIndex(({ who }) => who !== YOU) + 1);
    // One the owner wrote down with no more than a title
    const isNew = task.area === YOUR_OWN && !task.feedback.length;
    if (since.length || isNew) found[task.state].push({ path, ...task, since });
  } catch (error) {
    wrong.push(`${path}: ${error.message}`);
  }
}

for (const [state, head] of Object.entries(HEADS)) {
  if (!found[state].length) continue;
  console.log(`\n${head}\n`);
  for (const { path, title, ask, since } of found[state]) {
    console.log(`  ${title}   (${path})`);
    if (ask) console.log(`    Asked: ${ask}`);
    for (const { when, words } of since) console.log(`    ${when}\n${words.split('\n').map((line) => `    > ${line}`).join('\n')}`);
    console.log();
  }
}
if (wrong.length) console.log(`\nWith a mistake in them\n\n${wrong.map((line) => `  ${line}`).join('\n')}\n`);
if (!wrong.length && !Object.values(found).some((some) => some.length)) console.log('Nothing on the board waits for an answer.');
