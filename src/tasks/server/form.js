import { isSeq, parse, parseDocument } from 'yaml';
import { PAGES } from '../../playground/tools/places.js';

/*
  The form of a task's file, tasks/<name>.md: what it says, read; and the few things the board changes in it. A change takes
  hold of its own lines only, so whatever else an agent wrote stays as it was.

    ---
    title: Search results as cards
    state: review                               review, progress or done
    area: Talks
    part: talks/found                           the part of the site it is about, as places.js has them; of one about none, left out
    on: found-card/quiet                        which of the part's versions it is about, piece/version; of one about all of them, left out
    changed: 2026-12-27 10:59
    links:
      - { name: Search for "anger", to: "/talks?q=anger" }
    pictures:
      - { file: search-open.jpg, says: After pressing Details }
    references:                                 pictures of ideas, the owner's or an agent's
      - { file: leaf.jpg, says: "This green" }
    ask: Should this become the default?
    answers: [Not yet, "Yes, make it the default"]
    ---
    A few words in Markdown.

    ## Feedback

    ### You, 2026-12-27 14:32, on found-card/quiet       the version it is about, of one of the part's components; or left out

    > What was said, each line behind a mark of its own, so nothing in it is taken for a part of the file.

    ### Claude, 2026-12-27 15:10

    What was done about it.
*/

export const STATES = ['review', 'progress', 'done'];
export const YOU = 'You';
/** Whoever else writes here says who they are; a comma would end the name. */
export const isName = (who) => /^\p{L}[\p{L}\p{N} .-]{0,39}$/u.test(who);
/** The area of what the owner writes down as a new task. */
export const YOUR_OWN = 'Your own';

const PARTS = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/;
const FEEDBACK = /^## Feedback[ \t]*\r?$/m;
/** Who, when, and which version it is about. By hand the hour is left out at times. */
const ENTRY = /^### ([^,\n]+), (\d{4}-\d\d-\d\d(?: \d\d:\d\d)?)(?:, on ([^\r\n]*?))?[ \t]*\r?$/gm;

/** Something in a file that can't be read, in words for whoever opens the board. */
export class Unreadable extends Error {}

const text = (value) => (value === undefined || value === null || typeof value === 'object' ? '' : String(value).trim());

function isAddress(to) {
  if (/^\/(?![/\\])/.test(to)) return true;
  try {
    return ['http:', 'https:'].includes(new URL(to).protocol);
  } catch {
    return false;
  }
}

function frontMatter(head) {
  let data;
  try {
    data = parse(head) ?? {};
  } catch (error) {
    // The first line is the file's own ---
    const line = (error.linePos?.[0].line ?? 0) + 1;
    if (error.code === 'DUPLICATE_KEY') throw new Unreadable(`Line ${line} says something that was said before it: each thing is said once.`);
    throw new Unreadable(`Line ${line} can’t be read. Words with a colon, a comma or a quotation mark in them need quotation marks round them.`);
  }
  if (typeof data !== 'object' || Array.isArray(data)) throw new Unreadable('Between the two lines of dashes each line should say what it is: “title: …”.');
  return data;
}

/** Between { } a comma in words without quotation marks begins a new entry, “in two lines: nothing”. Those are put back to the words before them. */
function whole(entry) {
  if (!entry || typeof entry !== 'object') return {};
  const said = {};
  let last;
  for (const [key, value] of Object.entries(entry)) {
    if (value === null && last) said[last] = `${said[last]}, ${key}`;
    else said[(last = key)] = value;
  }
  return said;
}

function list(data, key) {
  const all = data[key] ?? [];
  if (!Array.isArray(all)) throw new Unreadable(`“${key}” should be a list, each on a line of its own that begins with a dash.`);
  return all;
}

/** Whether places.js has a part. */
export function isPart(said) {
  const [page, part, ...more] = said.split('/');
  return !more.length && Object.hasOwn(PAGES, page) && Object.hasOwn(PAGES[page].parts, part ?? '');
}

/** The part a task is about. One there isn't takes nothing from the task: it is shown and written on as before, and says so. */
function partOf(said, isKnown) {
  const [page] = said.split('/');
  if (!said || isKnown(said)) return { part: said, oddPart: '' };
  const parts = Object.hasOwn(PAGES, page) ? Object.keys(PAGES[page].parts).map((key) => `${page}/${key}`) : [];
  return { part: '', oddPart: `It says it is about “${said}”, and the site has no such part. ${parts.length ? `There are ${parts.join(', ')}` : `It should begin with one of ${Object.keys(PAGES).join(', ')}, and a slash`}.` };
}

/**
 * What a file says, as far as it can be read, and what can't be: { mistakes: ['Its state is …'], title, state, area, part, oddPart: what is
 * wrong with its part, on, changed, links, pictures, references, ask, answers, words, feedback: [{ who, when, on, words }] }
 * isKnown(part): whether there is such a part, where more are known than those of places.js
 */
export function readLoosely(source, isKnown = isPart) {
  const mistakes = [];
  /** What `read` says; where it can't, that is a mistake, and `otherwise` stands for it. */
  const attempt = (read, otherwise) => {
    try {
      return read();
    } catch (error) {
      if (!(error instanceof Unreadable)) throw error;
      mistakes.push(error.message);
      return otherwise;
    }
  };
  /** Each of a list by itself, so that one with a mistake doesn't take the others along. */
  const each = (key, read) => attempt(() => list(data, key), []).map(whole).flatMap((one) => attempt(() => [read(one)], []));

  const parts = source.match(PARTS);
  const lines = { state: stateOf(source) ?? STATES[0], part: source.match(/^part:[ \t]*([^\s#]+)/m)?.[1] };
  const data = attempt(() => {
    mustHaveHead(source);
    return frontMatter(parts[1]);
  }, lines);
  const title = text(data.title);
  if (data !== lines && !title) mistakes.push('It has no title.');
  if (!STATES.includes(data.state)) mistakes.push(`Its state is “${text(data.state)}”. It can be ${STATES.join(', ')}.`);
  const pictureOf = (picture) => {
    if (!text(picture.file)) throw new Unreadable('Each picture needs its file: “{ file: …, says: … }”.');
    return { file: text(picture.file), says: text(picture.says) };
  };
  const [words, feedback] = twoHalves(parts ? parts[2] : source);
  return {
    mistakes,
    title,
    state: STATES.includes(data.state) ? data.state : lines.state,
    area: text(data.area),
    ...partOf(text(data.part), isKnown),
    on: text(data.on),
    changed: text(data.changed),
    links: each('links', (link) => {
      const [name, to] = [text(link.name), text(link.to)];
      if (!name || !to) throw new Unreadable('Each link needs a name and where it leads: “{ name: …, to: … }”.');
      if (!isAddress(to)) throw new Unreadable(`The link “${name}” leads to “${to}”. It should begin with a slash, or with https://.`);
      return { name, to };
    }),
    pictures: each('pictures', pictureOf),
    references: each('references', pictureOf),
    ask: text(data.ask),
    answers: [...new Set(attempt(() => list(data, 'answers'), []).map(text).filter(Boolean))],
    words: parts ? words.trim() : '',
    feedback: feedbackOf(feedback),
  };
}

/** The same of a file without a mistake; of one that has any, the first is thrown. */
export function readForm(source, isKnown) {
  const { mistakes, ...form } = readLoosely(source, isKnown);
  if (mistakes.length) throw new Unreadable(mistakes[0]);
  return form;
}

/** A file without its two lines of dashes has no place for what is written: it is left alone. */
export function mustHaveHead(source) {
  if (!PARTS.test(source)) throw new Unreadable('It should begin with its title and state, between two lines of three dashes.');
}

/** The state a file is in, by its line, whatever else in it can't be read; null where it says none that there is. */
export function stateOf(source) {
  const head = source.match(PARTS)?.[1] ?? source;
  return STATES.find((state) => new RegExp(`^state:[ \\t]*(["']?)${state}\\1[ \\t]*(?:#.*)?\\r?$`, 'm').test(head)) ?? null;
}

function twoHalves(body) {
  const at = body.search(FEEDBACK);
  return at < 0 ? [body, ''] : [body.slice(0, at), body.slice(at)];
}

/** Each entry with where it begins. */
function entriesOf(half) {
  const heads = [...half.matchAll(ENTRY)];
  return heads.map((head, i) => ({
    at: head.index,
    who: head[1].trim(),
    when: head[2],
    on: head[3] ?? '',
    said: half.slice(head.index + head[0].length, heads[i + 1]?.index),
  }));
}

/** What was said. Words that stand before the first name are nobody's, and are shown all the same. */
function feedbackOf(half) {
  const entries = entriesOf(half);
  const before = half.slice(0, entries[0]?.at).replace(FEEDBACK, '').trim();
  return [...(before ? [{ who: '', when: '', on: '', said: before }] : []), ...entries].map(({ who, when, on, said }) => ({ who, when, on, words: unquoted(said) }));
}

function unquoted(said) {
  const lines = said.trim().split(/\r?\n/);
  return lines.every((line) => !line.trim() || line.startsWith('>')) ? lines.map((line) => line.replace(/^> ?/, '')).join('\n') : lines.join('\n');
}

/** Now, as the files say it: 2026-12-27 14:32, by this computer's clock. */
export function now() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** The file with one line of its front matter saying something else; what it said on several lines goes with it. */
export function withLine(source, key, value) {
  const [, head] = source.match(PARTS);
  const line = new RegExp(`^${key}:[^\\r\\n]*(?:\\r?\\n(?:[ \\t]+\\S|- )[^\\r\\n]*)*`, 'm');
  const changed = line.test(head) ? head.replace(line, () => `${key}: ${value}`) : `${head}\n${key}: ${value}`;
  return source.replace(head, () => changed);
}

/** The file with other words of its own; what was said about it stays. */
export function withWords(source, words) {
  const [, , body] = source.match(PARTS);
  const [, feedback] = twoHalves(body);
  return `${source.slice(0, source.length - body.length).trimEnd()}\n${guarded(words)}\n${feedback && `\n${feedback}`}`;
}

/** Words as YAML has them: JSON's quotation marks are its own too. */
export const inYaml = (value) => (/^[A-Za-z][\w./-]*$/.test(value) && !/^(true|false|null|yes|no|on|off)$/i.test(value) ? value : JSON.stringify(value));
const lineOf = (entry) => `{ ${Object.entries(entry).filter(([, value]) => value).map(([key, value]) => `${key}: ${inYaml(value)}`).join(', ')} }`;

/**
 * The file with one entry of a list of its front matter (links, pictures, references) added, put in the place of another, or taken off.
 * at: which one;  said: what stands there then, { file, says }, or null. The others stay as they were written.
 */
export function withListed(source, key, said, at = Infinity) {
  const entry = said && Object.fromEntries(Object.entries(said).filter(([, value]) => value));
  const [, head] = source.match(PARTS);
  const all = list(frontMatter(head), key).map(whole);
  const wanted = all.toSpliced(at, 1, ...(entry ? [entry] : []));
  const isRight = (changed) => {
    try {
      return JSON.stringify((parse(changed)?.[key] ?? []).map(whole)) === JSON.stringify(wanted);
    } catch {
      return false;
    }
  };
  const put = (from, to, lines) => head.slice(0, from) + lines + head.slice(to);

  const { value } = parseDocument(head).contents.items?.find((pair) => pair.key?.value === key) ?? {};
  const spot = value && isSeq(value) && !value.flow && value.items.length ? value.items.map((item) => linesAt(head, item)) : null;
  const block = `${key}:${wanted.map((one) => `\n  - ${lineOf(one)}`).join('')}`;
  let changed;
  if (!value) changed = `${head}\n${block}`;
  else if (spot && wanted.length) {
    const one = spot[Math.min(at, spot.length - 1)];
    const dash = head.slice(one.from).match(/^[ \t]*- */)?.[0];
    const own = entry && `${dash}${lineOf(entry)}`;
    if (at >= spot.length) changed = put(one.to, one.to, `\n${own}`);
    else changed = entry ? put(one.from, one.to, own) : head.slice(0, one.from) + head.slice(one.to).replace(/^\r?\n/, '');
  }
  // Written in a way of its own, or taken to pieces wrongly here: the whole list is written anew
  if (!changed || !isRight(changed.replace(/\r?\n$/, ''))) changed = withoutKey(head, key, value) + (wanted.length ? `\n${block}` : '');
  return source.replace(head, () => changed.replace(/^\r?\n/, '').replace(/\r?\n$/, ''));
}

/** The whole lines something of the front matter stands on. */
function linesAt(head, { range: [begin, end] }) {
  const last = begin + head.slice(begin, end).trimEnd().length;
  const next = head.indexOf('\n', last);
  return { from: head.lastIndexOf('\n', begin - 1) + 1, to: next < 0 ? head.length : next - (head[next - 1] === '\r' ? 1 : 0) };
}

function withoutKey(head, key, value) {
  const from = head.search(new RegExp(`^["']?${key}["']?[ \\t]*:`, 'm'));
  if (from < 0) return head;
  const end = head.indexOf('\n', from);
  const to = value?.range && value.range[1] > value.range[0] ? linesAt(head, value).to : end < 0 ? head.length : end;
  return (head.slice(0, from).replace(/\r?\n$/, '') + head.slice(to)).replace(/^\r?\n/, '');
}

/** when: said where it goes back to what it was */
export const withState = (source, state, when = now()) => withLine(withLine(source, 'state', state), 'changed', when);
export const isTime = (when) => /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(when);

/** A line that would be taken for a part of the file's own stands with a stroke before it, which Markdown leaves out. */
const guarded = (words) => words.replace(/^(?=### [^,\n]+, \d{4}-|## Feedback[ \t]*$)/gm, '\\');

/** The file with an entry added at its end. What the owner says is written to the letter, what anyone else does is Markdown. on: a version */
export function withEntry(source, who, words, on = '') {
  const said = who === YOU ? words.split('\n').map((line) => `> ${line}`.trimEnd()).join('\n') : guarded(words);
  const start = FEEDBACK.test(source) ? source.trimEnd() : `${source.trimEnd()}\n\n## Feedback`;
  return `${start}\n\n### ${who}, ${now()}${on && `, on ${on}`}\n\n${said}\n`;
}

/** The last entry of a file, { who, when, on, words }. */
export const lastEntry = (source) => readLoosely(source).feedback.at(-1);

/** The file without its last entry. */
export function withoutLastEntry(source) {
  const from = source.search(FEEDBACK);
  const { at } = entriesOf(source.slice(from)).at(-1);
  const isAlone = !source.slice(from, from + at).replace(FEEDBACK, '').trim();
  return `${source.slice(0, isAlone ? from : from + at).trimEnd()}\n`;
}

/** A new file, of a title. words: what stands under its front matter */
export function newFile(title, { state = 'progress', area = YOUR_OWN, part, on, words } = {}) {
  const lines = { title: JSON.stringify(title), state, area: area && (area === YOUR_OWN ? area : inYaml(area)), part: part && inYaml(part), on: on && inYaml(on), changed: now() };
  return `---\n${Object.entries(lines).filter(([, value]) => value).map(([key, value]) => `${key}: ${value}\n`).join('')}---\n${words ? `${guarded(words)}\n` : ''}`;
}
