/* The frames are loaded a few at a time, what one came to look at first, so that it is there at once. */
/** What one looks at, what is beside it, and what can wait until nothing else is on its way. */
export const FIRST = 0;
const NEXT = 1;
export const LAST = 2;

const AT_ONCE = 3;
/** One that says nothing doesn't keep the others waiting (ms). */
const AT_MOST = 4000;

let going = 0;
let waiting = [];

function next() {
  while (waiting.length && going < AT_ONCE) {
    const [one] = waiting.toSorted((a, b) => a.rank - b.rank);
    if (one.rank === LAST && going) return;
    waiting = waiting.filter((other) => other !== one);
    going += 1;
    one.leave = () => {
      one.leave = () => {};
      clearTimeout(one.late);
      going -= 1;
      next();
    };
    one.late = setTimeout(() => one.leave(), AT_MOST);
    one.start();
  }
}

/** Waits for a place, then calls start. Returns done(): it is there, or it is no longer wanted. */
export function takeTurn(start, rank = NEXT) {
  const one = { start, rank, leave: () => (waiting = waiting.filter((other) => other !== one)) };
  waiting.push(one);
  // After all that asked together, so that what comes first is known
  queueMicrotask(next);
  return () => one.leave();
}
