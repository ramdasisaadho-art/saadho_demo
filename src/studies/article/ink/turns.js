/** So long at a time, ms; then the page has its turn. */
const TURN = 6;

/**
 * For long work done in small portions, so that the page never stops for it. Gives a function to await between two portions: it lets the page
 * have its turn when it is time, and says whether the work is still wanted (signal: an AbortSignal).
 */
export function turnsOf(signal) {
  let until = performance.now() + TURN;
  return async () => {
    if (performance.now() > until) {
      await new Promise((done) => setTimeout(done));
      until = performance.now() + TURN;
    }
    return !signal.aborted;
  };
}
