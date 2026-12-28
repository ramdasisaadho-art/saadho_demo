import { followers } from './followers.js';

/**
 * Something this browser remembers, for useSyncExternalStore: { read, write, follow }. Another tab may change it, and so may
 * the pages in between when the browser brings this one back as it was: then it is read again. Without storage (a private
 * window) it lasts as long as the page.
 *
 *   const own = stored('saadho-talks', (found) => ({ ...NOTHING, ...found }));
 *   export const useKept = () => useSyncExternalStore(own.follow, own.read, () => NOTHING);
 *   own.write({ ...own.read(), last: id });
 *
 * from(found): what is made of what lies there, null if nothing does. read() gives the same until it is another
 */
export function stored(key, from = (found) => found) {
  const { follow, tell } = followers();
  // As it was last read or written; undefined before that
  let text;
  let now;

  /** Whether another lies there than the one that is known. */
  function look() {
    const was = text;
    try {
      text = localStorage.getItem(key);
    } catch {
      text ??= null;
    }
    if (text === was) return false;
    now = from(parsed(text));
    return true;
  }

  if (typeof window !== 'undefined') {
    const again = () => text !== undefined && look() && tell();
    window.addEventListener('storage', again);
    window.addEventListener('pageshow', again);
  }

  return {
    follow,
    read() {
      if (text === undefined) look();
      return now;
    },
    write(value) {
      now = value;
      text = JSON.stringify(value);
      try {
        localStorage.setItem(key, text);
      } catch {
        // For this page only
      }
      tell();
    },
  };
}

/** A list with this one put first in it, or taken out if it is there. */
export const turned = (list, one) => (list.includes(one) ? list.filter((other) => other !== one) : [one, ...list]);

/** Nothing, too, if it can't be read. */
function parsed(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
