/** This long (ms) the film is waited for that was sent somewhere: until then it may still tell of where it was. */
const WAIT = 4000;
/** How far (s) round a place it has come to it: the player begins at whole seconds. */
const NEAR = { before: 1.5, after: 3 };

/**
 * Where a film is, once it has come to where it was sent.
 * Returns { sent(second), heard(second) }: `heard` is told what the player tells, and answers with where the film is, or
 * null while it is still on its way
 */
export function whereFilmIs() {
  let to = null;
  return {
    sent(second) {
      to = { second, since: performance.now() };
    },
    heard(second) {
      if (to) {
        const by = second - to.second;
        const isThere = by >= 0 && by < NEAR.after;
        const isComing = by < 0 && by > -NEAR.before;
        if (isComing || (!isThere && performance.now() - to.since < WAIT)) return null;
        to = null;
      }
      return second;
    },
  };
}
