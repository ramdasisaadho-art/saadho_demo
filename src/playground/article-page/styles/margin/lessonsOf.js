const LABEL = /^<p><strong>([^<]*)<\/strong><\/p>/;
/** A bold line as short as this, by itself, is the name of what follows (who is speaking), and no sentence. */
const NAME_AT_MOST = 60;
const OVER_BOTH = ['quotation', 'photo', 'stroke', 'signature'];

/**
 * The blocks as rows of two columns:
 *   { name, id, as, blocks }   a lesson: its name for the margin, if it has one, and its text
 *   { part: block }            a part's name over its lessons
 *   { wide: block }            what goes over both columns
 * The smaller of the two headings an article has is the one in the margin, so an article with parts alone has their names there.
 */
export function lessonsOf(blocks) {
  const named = blocks.some(({ kind }) => kind === 'small-heading') ? 'small-heading' : 'heading';
  const rows = [];
  let lesson;
  const begin = (row) => rows.push((lesson = { blocks: [], ...row }));
  for (const block of blocks) {
    const { kind, html, id } = block;
    const label = kind === 'verse' && LABEL.exec(html);
    if (kind === named) begin({ name: html, id, as: named === 'heading' ? 'h2' : 'h3' });
    else if (kind === 'heading') {
      rows.push({ part: block });
      lesson = undefined;
    } else if (OVER_BOTH.includes(kind)) {
      rows.push({ wide: block });
      lesson = undefined;
    } else if (block.isStrong && html.replace(/<[^>]*>/g, '').length <= NAME_AT_MOST) begin({ name: html, as: 'p' });
    else if (label) begin({ name: label[1], as: 'p', blocks: [{ kind, html: html.replace(LABEL, '') }] });
    else {
      if (!lesson) begin({});
      lesson.blocks.push(block);
    }
  }
  return rows;
}
