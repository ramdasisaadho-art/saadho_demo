import { join } from 'node:path';
import { freeName, inTheWay } from '../../studies/looks/lookName.js';
import { now } from './form.js';
import { Refused, textOf, writingIn } from './writing.js';

/*
  The looks the owner has kept in the studies' panel (src/studies/looks/), in one file, tasks/looks.json, so that every browser has them, and
  an agent can read them:
    { "/articles/": [{ "name": "evening", "title": "Evening", "asks": "head=left&letters=serif", "saved": "2026-12-28 21:40", "was": ["dusk"] }] }
  By kind of page (src/studies/looks/readySets.js, kindOf). name: in the address, ?set=evening;  was: names it had before, whose links still lead to it.
*/

const FILE = 'looks.json';
const MOST_TITLE = 60;
const MOST_ASKS = 2000;

const isLook = (look) => ['name', 'title', 'asks'].every((key) => typeof look?.[key] === 'string') && (look.was === undefined || Array.isArray(look.was));

/** What the file says: { kinds, wrong? }. One with a mistake in it has no looks, and says so. */
function read(text) {
  if (!text.trim()) return { kinds: {} };
  try {
    const kinds = JSON.parse(text);
    if (kinds && typeof kinds === 'object' && Object.values(kinds).every((looks) => Array.isArray(looks) && looks.every(isLook))) return { kinds };
  } catch {
    // Said below
  }
  return { kinds: {}, wrong: `The file of your looks, tasks/${FILE}, has a mistake in it. Nothing can be kept until that is put right.` };
}

function titleOf(value) {
  // eslint-disable-next-line no-control-regex
  const title = typeof value === 'string' ? value.replace(/[\u0000-\u001F\u007F\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim() : '';
  if (!title) throw new Refused('It needs a name.');
  if (title.length > MOST_TITLE) throw new Refused(`That is a little long: ${MOST_TITLE} letters at most.`);
  return title;
}

function asksOf(value) {
  const asks = typeof value === 'string' && value.length <= MOST_ASKS ? new URLSearchParams(value).toString() : '';
  if (!asks) throw new Refused('Nothing is changed on this page, so there is nothing to keep.');
  return asks;
}

export function looksIn(folder) {
  const path = join(folder, FILE);
  const { alone, rewrite } = writingIn(folder);

  /** { looks: { kind: [look] }, wrong? } */
  function all() {
    const { kinds, wrong } = read(textOf(path));
    return { looks: kinds, ...(wrong && { wrong }) };
  }

  /** For the head of a study page. */
  function script() {
    const { looks, wrong } = all();
    return `window.saadhoLooks = ${JSON.stringify(looks)};${wrong ? ` console.warn(${JSON.stringify(wrong)});` : ''}`;
  }

  /**
   * One change to the looks of a kind of page, `at`, as the panel asks for it:
   *   { at, title, asks }          kept, under that title
   *   { at, name, title }          called something else
   *   { at, name, removes: true }  taken away
   *   { at, puts: look, to }       that taken back: it is where it was
   * Returns its name.
   */
  function change({ at, name, title, asks, removes, puts, to }) {
    if (typeof at !== 'string' || !/^\/[\w/-]*$/.test(at)) throw new Refused('There is no such page.');
    let called = name;
    alone(() => rewrite(path, (text) => {
      const { kinds, wrong } = read(text);
      if (wrong) throw new Refused(wrong, 409);
      const looks = kinds[at] ?? [];
      const free = (wanted, others) => {
        const other = inTheWay(wanted, others);
        if (other) throw new Refused(`There is one called “${other.title}” already.`, 409);
        return freeName(wanted, others);
      };
      const write = (next) => {
        const { [at]: _, ...rest } = kinds;
        return `${JSON.stringify(next.length ? { ...kinds, [at]: next } : rest, null, 2)}\n`;
      };
      if (puts) {
        if (!isLook(puts)) throw new Refused('That is no look.');
        called = puts.name;
        // Sent twice, or somebody has kept one of that name since
        if (inTheWay(puts.title, looks)) throw new Refused(`There is one called “${puts.title}” already.`, 409);
        const { name: own, title: said, asks: chosen, saved, was } = puts;
        return write(looks.toSpliced(Number.isInteger(to) ? to : looks.length, 0, { name: own, title: titleOf(said), asks: asksOf(chosen), saved, was }));
      }
      if (name === undefined) {
        const said = titleOf(title);
        called = free(said, looks);
        return write([...looks, { name: called, title: said, asks: asksOf(asks), saved: now() }]);
      }
      const look = looks.find((one) => one.name === name);
      if (!look) throw new Refused('This look isn’t there any more.', 404);
      const others = looks.filter((one) => one !== look);
      if (removes) return write(others);
      const said = titleOf(title);
      called = free(said, others);
      const was = [...new Set([...(look.was ?? []), look.name])].filter((one) => one !== called);
      return write(looks.map((one) => (one === look ? { ...look, name: called, title: said, was: was.length ? was : undefined } : one)));
    }));
    return called;
  }

  return { all, script, change };
}
