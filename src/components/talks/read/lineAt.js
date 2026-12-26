/** The line a second falls in, by its number; -1 before the first. */
export const lineAt = (lines, second) => (lines && second !== null ? lines.findLastIndex(([at]) => at <= second) : -1);
