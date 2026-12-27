/* The frames are loaded a few at a time, and what one came to look at before all others, so that it is there at once. */
/** What one looks at, what is beside it, and what can wait until nothing else is on its way. */
export const FIRST = 0;
const NEXT = 1;
export const LAST = 2;

const AT_ONCE = 3;
/** One that says nothing doesn't keep the others waiting (ms). */
const AT_MOST = 4000;

let going = [];
let waiting = [];

function next() {
  while (waiting.length && going.length < AT_ONCE) {
    const [one] = waiting.toSorted((a, b) => a.rank - b.rank);
    if (going.some(({ rank }) => rank === FIRST && one.rank !== FIRST) || (one.rank === LAST && going.length)) return;
    waiting = waiting.filter((other) => other !== one);
    going.push(one);
    one.leave = () => {
      one.leave = () => {};
      clearTimeout(one.late);
      going = going.filter((other) => other !== one);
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
  setTimeout(next);
  return () => one.leave();
}
