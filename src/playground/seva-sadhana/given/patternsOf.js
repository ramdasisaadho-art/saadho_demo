/**
 * The second paragraph in its parts, for an idea that sets the old patterns apart: { lead: 'When you serve, … too:', patterns: ['the need for recognition,', …] }.
 * Its words and marks stay as they are: the lead and the patterns one after another, a space between them, are the paragraph.
 */
export function patternsOf(text) {
  const [, lead, rest] = text.match(/^(.*?:)\s+(.*)$/s) ?? [, text, ''];
  return { lead, patterns: rest.match(/[^,]+(?:,|$)/g)?.map((one) => one.trim()) ?? [] };
}
