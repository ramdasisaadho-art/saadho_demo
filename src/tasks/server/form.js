import { parse } from 'yaml';
import { PAGES } from '../../playground/tools/places.js';

/*
  The form of a task's file, tasks/<name>.md: what it says, read; and the few things the board changes in it. A change takes
  hold of its own lines only, so whatever else an agent wrote stays as it was.

    ---
    title: Search results as cards
    state: review                               review, progress or done
    area: Talks
    part: talks/found                           the part of the site it is about, as places.js has them; of one about none, left out
    changed: 2026-12-27 10:59
    links:
      - { name: Search for "anger", to: "/talks?q=anger" }
    pictures:
      - { file: search-open.jpg, says: After pressing Details }
    ask: Should this become the default?
    answers: [Not yet, "Yes, make it the default"]
    ---
    A few words in Markdown.

    ## Feedback

    ### You, 2026-12-27 14:32

    > What was said, each line behind a mark of its own, so nothing in it is taken for a part of the file.

    ### Claude, 2026-12-27 15:10

    What was done about it.
*/

export const STATES = ['review', 'progress', 'done'];
export const YOU = 'You';
/** The area of what the owner writes down as a new task. */
export const YOUR_OWN = 'Your own';

const PARTS = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/;
const FEEDBACK = /^## Feedback[ \t]*\r?$/m;
const ENTRY = /^### ([^,\n]+), (\d{4}-\d\d-\d\d \d\d:\d\d)[ \t]*\r?$/gm;

/** Something in a file that can't be read, in words for whoever opens the board. */
export class Unreadable extends Error {}

const text = (value) => (value === undefined || value === null ? '' : String(value).trim());

function isAddress(to) {
  if (/^\/(?![/\\])/.test(to)) return true;
  try {
    return ['http:', 'https:'].includes(new URL(to).protocol);
  } catch {
    return false;
  }
}

function frontMatter(head) {
  try {
    return parse(head) ?? {};
  } catch (error) {
    // The first line is the file's own ---
    const line = (error.linePos?.[0].line ?? 0) + 1;
    throw new Unreadable(`Line ${line} can’t be read. Words with a colon, a comma or a quotation mark in them need quotation marks round them.`);
  }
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

/** The part a task is about. One there isn't takes nothing from the task: it is shown and written on as before, and says so. */
function partOf(said) {
  const [page, part, ...more] = said.split('/');
  if (!said || (!more.length && Object.hasOwn(PAGES, page) && Object.hasOwn(PAGES[page].parts, part ?? ''))) return { part: said, oddPart: '' };
  const parts = Object.hasOwn(PAGES, page) ? Object.keys(PAGES[page].parts).map((key) => `${page}/${key}`) : [];
  return { part: '', oddPart: `It says it is about “${said}”, and the site has no such part. ${parts.length ? `There are ${parts.join(', ')}` : `It should begin with one of ${Object.keys(PAGES).join(', ')}, and a slash`}.` };
}

/** What a file says: { title, state, area, part, oddPart: what is wrong with its part, changed, links, pictures, ask, answers, words, feedback: [{ who, when, words }] } */
export function readForm(source) {
  const parts = source.match(PARTS);
  if (!parts) throw new Unreadable('It should begin with its title and state, between two lines of three dashes.');
  const data = frontMatter(parts[1]);
  if (typeof data !== 'object' || Array.isArray(data)) throw new Unreadable('Between the two lines of dashes each line should say what it is: “title: …”.');
  const title = text(data.title);
  if (!title) throw new Unreadable('It has no title.');
  if (!STATES.includes(data.state)) throw new Unreadable(`Its state is “${text(data.state)}”. It can be ${STATES.join(', ')}.`);
  const links = list(data, 'links').map(whole).map((link) => {
    const [name, to] = [text(link.name), text(link.to)];
    if (!name || !to) throw new Unreadable('Each link needs a name and where it leads: “{ name: …, to: … }”.');
    if (!isAddress(to)) throw new Unreadable(`The link “${name}” leads to “${to}”. It should begin with a slash, or with https://.`);
    return { name, to };
  });
  const pictures = list(data, 'pictures').map(whole).map((picture) => {
    if (!text(picture.file)) throw new Unreadable('Each picture needs its file: “{ file: …, says: … }”.');
    return { file: text(picture.file), says: text(picture.says) };
  });
  const [words, feedback] = twoHalves(parts[2]);
  return {
    title,
    state: data.state,
    area: text(data.area),
    ...partOf(text(data.part)),
    changed: text(data.changed),
    links,
    pictures,
    ask: text(data.ask),
    answers: [...new Set(list(data, 'answers').map(text).filter(Boolean))],
    words: words.trim(),
    feedback: entriesOf(feedback).map(({ who, when, said }) => ({ who, when, words: unquoted(said) })),
  };
}

/** The state a file says it is in, where the rest of it can't be read. */
export const stateSaid = (source) => STATES.find((state) => new RegExp(`^state:[ \\t]*${state}[ \\t]*\\r?$`, 'm').test(source)) ?? 'review';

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
    said: half.slice(head.index + head[0].length, heads[i + 1]?.index),
  }));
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

/** The file with one line of its front matter saying something else. */
function withLine(source, key, value) {
  const [, head] = source.match(PARTS);
  const line = new RegExp(`^${key}:[^\\r\\n]*`, 'm');
  const changed = line.test(head) ? head.replace(line, () => `${key}: ${value}`) : `${head}\n${key}: ${value}`;
  return source.replace(head, () => changed);
}

/** when: said where it goes back to what it was */
export const withState = (source, state, when = now()) => withLine(withLine(source, 'state', state), 'changed', when);
export const isTime = (when) => /^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(when);

/** The file with an entry added at its end. */
export function withEntry(source, who, words) {
  const quoted = words.split('\n').map((line) => `> ${line}`.trimEnd()).join('\n');
  const start = FEEDBACK.test(source) ? source.trimEnd() : `${source.trimEnd()}\n\n## Feedback`;
  return `${start}\n\n### ${who}, ${now()}\n\n${quoted}\n`;
}

/** The last entry of a file, { who, when, words }. */
export const lastEntry = (source) => readForm(source).feedback.at(-1);

/** The file without its last entry. */
export function withoutLastEntry(source) {
  const from = source.search(FEEDBACK);
  const entries = entriesOf(source.slice(from));
  return `${source.slice(0, entries.length > 1 ? from + entries.at(-1).at : from).trimEnd()}\n`;
}

/** A new file, of a title. JSON's quotation marks are YAML's too. */
export const newFile = (title) => `---\ntitle: ${JSON.stringify(title)}\nstate: progress\narea: ${YOUR_OWN}\nchanged: ${now()}\n---\n`;
