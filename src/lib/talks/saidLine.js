/* A line of what is said in a talk, as its file has it: "m:ss words", "1:02:33 words" past the hour (transcript.js).
   By itself, so that the browser reads one without what checks the files. */

const LINE = /^(\d+):(\d{2})(?::(\d{2}))? (\S.*)$/;

/** "1:02:12 what is said" → [3732, "what is said"]; null if the line isn't "m:ss words". */
export function readLine(line) {
  const m = LINE.exec(line);
  if (!m) return null;
  return [m[3] === undefined ? +m[1] * 60 + +m[2] : +m[1] * 3600 + +m[2] * 60 + +m[3], m[4]];
}

/** The second a line begins at, or null. */
export const lineStart = (line) => readLine(line)?.[0] ?? null;

/** The words of a line, without its time. */
export const lineWords = (line) => readLine(line)?.[1] ?? '';
