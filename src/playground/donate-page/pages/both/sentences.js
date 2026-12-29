/** The first sentence of a text, and all that follows it. */
export const sentences = (text) => text.match(/^(.*?[.!?])(?:\s+(.*))?$/s).slice(1);
