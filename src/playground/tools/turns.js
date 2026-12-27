/* The frames are loaded a few at a time, those in sight first, so that the first is there at once; what can wait comes last. */
const AT_ONCE = 3;
/** One that says nothing doesn't keep the others waiting (ms). */
const AT_MOST = 4000;

let going = 0;
let waiting = [];

function next() {
  while (waiting.length && going < AT_ONCE) {
    const one = waiting.find(({ isLast }) => !isLast) ?? (going ? null : waiting[0]);
    if (!one) return;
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
export function takeTurn(start, isLast = false) {
  const one = { start, isLast, leave: () => (waiting = waiting.filter((other) => other !== one)) };
  waiting.push(one);
  // After all that asked together, so that what is last is known to be
  queueMicrotask(next);
  return () => one.leave();
}
