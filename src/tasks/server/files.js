import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { imageMetadata } from 'astro/assets/utils';
import { markdownToMdast } from 'satteri';
import { isTime, lastEntry, newFile, readForm, stateSaid, STATES, Unreadable, withEntry, withoutLastEntry, withState, YOU } from './form.js';
import { treeOf } from './tree.js';

/*
  The tasks on the disk: tasks/<name>.md, those put away in tasks/archive/, and their pictures in tasks/pictures/; and the small pictures
  of components in tasks/stills/<piece>/<version>.jpg, which are only shown from here. All that the board can do to the tasks is here: `change` takes what is asked for apart, and nothing else reaches a file. It never deletes one, and
  a name is only ever one of those that are there.
*/

export const ARCHIVE = 'archive';
/** Hidden, so it is never taken for a task: a file is written here first, then takes its place in one step. Each server has its own, since
    those of several worktrees write in one folder. */
const HALF_WRITTEN = `.being-written-${process.pid}`;
const PLAIN_NAME = /^[\p{L}\p{N}_-]+$/u;
const PLAIN_PICTURE = /^[\p{L}\p{N}_-][\p{L}\p{N}._ -]*$/u;
const PICTURES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif' };
const STILL = '.jpg';
const MOST_WORDS = 8000;
const MOST_TITLE = 160;

/** A change that isn't made, and why, in words for the board. */
export class Refused extends Error {
  constructor(why, status = 400) {
    super(why);
    this.status = status;
  }
}

export function tasksIn(folder) {
  const archive = join(folder, ARCHIVE);
  const isFile = (path) => lstatSync(path, { throwIfNoEntry: false })?.isFile() ?? false;
  const sizes = new Map();

  const filesIn = (dir) => (existsSync(dir) ? readdirSync(dir) : [])
    .filter((file) => file.endsWith('.md') && !file.startsWith('.') && file !== 'README.md' && isFile(join(dir, file)));

  /** Every file there is: { name, path, isArchived } */
  const places = () => [[folder, false], [archive, true]].flatMap(([dir, isArchived]) => filesIn(dir).map((file) => ({ name: file.slice(0, -3), path: join(dir, file), isArchived })));

  function placeOf(name) {
    const place = typeof name === 'string' && PLAIN_NAME.test(name) && places().find((one) => one.name === name);
    if (!place) throw new Refused('This task isn’t there any more.', 404);
    return place;
  }

  /** A picture as the page needs it, with its size, so that its place is kept before it comes. */
  async function pictureOf({ file, says }) {
    const path = pathOfPicture(file);
    if (!path) return { file, says, isMissing: true };
    const stamp = Math.round(statSync(path).mtimeMs);
    const key = `${file} ${stamp}`;
    if (!sizes.has(key)) sizes.set(key, await imageMetadata(readFileSync(path), file).then(({ width, height }) => ({ width, height }), () => null));
    const size = sizes.get(key);
    return size ? { file, says, stamp, ...size } : { file, says, isMissing: true };
  }

  function pathOfPicture(file) {
    const path = join(folder, 'pictures', file);
    return PLAIN_PICTURE.test(file) && PICTURES[extname(file).toLowerCase()] && isFile(path) ? path : null;
  }

  async function read({ name, path, isArchived }) {
    const source = readFileSync(path, 'utf8');
    try {
      if (!PLAIN_NAME.test(name)) throw new Unreadable('Its name can hold letters, figures and hyphens, and nothing else.');
      const { words, feedback, pictures, ...said } = readForm(source);
      return {
        name,
        isArchived,
        ...said,
        words: treeOf(markdownToMdast(words)),
        pictures: await Promise.all(pictures.map(pictureOf)),
        // What you wrote is shown to the letter; what an agent writes is Markdown, as the task's own words are
        feedback: feedback.map((one) => (one.who === YOU ? one : { ...one, tree: treeOf(markdownToMdast(one.words)) })),
      };
    } catch (error) {
      if (!(error instanceof Unreadable)) throw error;
      return { name, isArchived, title: name, state: stateSaid(source), wrong: error.message };
    }
  }

  /** All there is to show: { hasFolder, tasks } */
  async function all() {
    return { hasFolder: existsSync(folder), tasks: await Promise.all(places().map(read)) };
  }

  /** How many wait to be reviewed. */
  const waits = async () => (await all()).tasks.filter(({ state, isArchived, wrong }) => state === 'review' && !isArchived && !wrong).length;

  /** Changes a file as it is at this moment. Where someone else writes it in the same moment, theirs is read and changed. */
  function rewrite(path, how) {
    for (;;) {
      const before = readFileSync(path, 'utf8');
      const after = how(before);
      if (after === before) return;
      const half = join(folder, HALF_WRITTEN);
      writeFileSync(half, after);
      if (readFileSync(path, 'utf8') === before) {
        renameSync(half, path);
        return;
      }
    }
  }

  function freeName(name) {
    const taken = new Set(places().map((one) => one.name));
    let free = name;
    for (let n = 2; taken.has(free); n += 1) free = `${name}-${n}`;
    return free;
  }

  /** Takes a file to another folder, never over one that is there. Returns its name. */
  function carry({ name, path }, dir) {
    mkdirSync(dir, { recursive: true });
    const called = existsSync(join(dir, `${name}.md`)) ? freeName(name) : name;
    renameSync(path, join(dir, `${called}.md`));
    return called;
  }

  /** To a state, or to the archive, where it keeps the one it had. */
  function put(place, to, when) {
    if (to === ARCHIVE) return place.isArchived ? place.name : carry(place, archive);
    rewrite(place.path, (source) => (readForm(source).state === to ? source : withState(source, to, isTime(when) ? when : undefined)));
    return place.isArchived ? carry(place, folder) : place.name;
  }

  /** Your words on a task. Sent twice, since the answer to the first was lost, they are written once. */
  const say = ({ path }, words) => rewrite(path, (source) => {
    const last = lastEntry(source);
    return last?.who === YOU && last.words === words ? source : withEntry(source, YOU, words);
  });

  const unsay = ({ path }, words) => rewrite(path, (source) => {
    const last = lastEntry(source);
    if (last?.who !== YOU || last.words !== words) throw new Refused('Somebody has written on this task since, so it stays as it is.', 409);
    return withoutLastEntry(source);
  });

  function add(title, words) {
    // Sent twice, too
    const same = places().filter(({ isArchived }) => !isArchived).find(({ path }) => {
      try {
        const there = readForm(readFileSync(path, 'utf8'));
        return there.title === title && there.state === 'progress' && (there.feedback[0]?.words ?? '') === words && there.feedback.length < 2;
      } catch {
        return false;
      }
    });
    if (same) return same.name;
    const plain = title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48).replace(/-$/, '');
    const name = freeName(plain || 'your-task');
    mkdirSync(folder, { recursive: true });
    const half = join(folder, HALF_WRITTEN);
    writeFileSync(half, words ? withEntry(newFile(title), YOU, words) : newFile(title));
    renameSync(half, join(folder, `${name}.md`));
    return name;
  }

  /**
   * One change, as the page asks for it:
   *   { task, to }          to a state, or to the archive
   *   { task, to, says }    your words on it, and there
   *   { task, to, unsays }  those taken back, and where it was; `changed`, when that was
   *   { title, says }       a new task
   * Returns the name of the task.
   */
  function change({ task, to, says, unsays, title, changed }) {
    const words = wordsOf(says ?? unsays, MOST_WORDS);
    try {
      if (title !== undefined) {
        const called = wordsOf(title, MOST_TITLE).replace(/\s+/g, ' ');
        if (!called) throw new Refused('A task needs a title.');
        return add(called, words);
      }
      const place = placeOf(task);
      if (![...STATES, ARCHIVE].includes(to)) throw new Refused('A task can’t be moved there.');
      if (says !== undefined && !words) throw new Refused('There are no words in it.');
      if (says !== undefined) say(place, words);
      if (unsays !== undefined) unsay(place, words);
      return put(place, to, changed);
    } catch (error) {
      if (error instanceof Unreadable) throw new Refused(`Its file has a mistake in it, so nothing can be written there. ${error.message}`, 409);
      throw error;
    } finally {
      const half = join(folder, HALF_WRITTEN);
      if (isFile(half)) unlinkSync(half);
    }
  }

  /** A picture's bytes, with what it is; null where there is none of that name. */
  function picture(file) {
    const path = pathOfPicture(file);
    return path && { type: PICTURES[extname(file).toLowerCase()], bytes: readFileSync(path) };
  }

  /** The components' small pictures there are: { stills: { 'play-button/strings': when it was made } } */
  function stills() {
    const root = join(folder, 'stills');
    const pieces = existsSync(root) ? readdirSync(root).filter((name) => statSync(join(root, name)).isDirectory()) : [];
    const made = pieces.flatMap((piece) => readdirSync(join(root, piece)).filter((file) => file.endsWith(STILL))
      .map((file) => [`${piece}/${file.slice(0, -STILL.length)}`, Math.round(statSync(join(root, piece, file)).mtimeMs)]));
    return { stills: Object.fromEntries(made) };
  }

  /** The bytes of one of them; null where there is none: only what is in the list is ever opened. */
  function still(piece, version) {
    if (!Object.hasOwn(stills().stills, `${piece}/${version}`)) return null;
    return { type: PICTURES[STILL], bytes: readFileSync(join(folder, 'stills', piece, version + STILL)) };
  }

  return { all, waits, change, picture, stills, still };
}

/** Words someone sent: text, not too long, without what can't be seen. */
function wordsOf(value, most) {
  if (value === undefined) return '';
  if (typeof value !== 'string') throw new Refused('Only words can be written on a task.');
  // eslint-disable-next-line no-control-regex
  const words = value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F\u2028\u2029]/g, '').trim();
  if (words.length > most) throw new Refused(`That is a little long: ${most} letters at most.`, 413);
  return words;
}
