// A sentence shorter than this doesn't stand alone: a greeting, a name ("Dr.")
const LEAST = 60;

/** What a longer text begins with: its first sentence, whole, or its first two where that one is only a few words. */
export function beginOf(text) {
  for (const { index } of text.matchAll(/(?<=[.!?।]["”’)]*)\s+/g)) {
    if (index >= LEAST) return text.slice(0, index);
  }
  return text;
}
