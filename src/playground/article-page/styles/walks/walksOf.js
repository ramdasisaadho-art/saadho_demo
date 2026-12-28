/*
  An article's blocks as walks and rests:

    { kind: 'walk', name, blocks }   name: { as, html, id }, the words it begins with, if it has a name
    { kind: 'chapter', html, id }    a part's name, where there are smaller ones under it
    { kind: 'rest', block }          a quotation, a verse or a photo: it stands where a stroke would
    { kind: 'end', blessing, signedBy }

  The smallest names an article has run into their text: in most articles that is the only kind there is.
*/
const RESTS = new Set(['quotation', 'verse', 'photo']);

export function walksOf(blocks) {
  const runsIn = blocks.some(({ kind }) => kind === 'small-heading') ? 'small-heading' : 'heading';
  const way = [];
  let walk;
  const set = (part) => {
    way.push(part);
    walk = undefined;
  };
  const begin = (name) => {
    walk = { kind: 'walk', name, blocks: [] };
    way.push(walk);
  };

  blocks.forEach((block, i) => {
    const { kind, html, id } = block;
    if (kind === runsIn) begin({ as: kind === 'heading' ? 'h2' : 'h3', html, id });
    else if (kind === 'heading') set({ kind: 'chapter', html, id });
    else if (kind === 'signature') set({ kind: 'end', blessing: block.blessing, signedBy: block.name });
    else if (RESTS.has(kind)) set({ kind: 'rest', block });
    else if (kind === 'stroke') walk = undefined;
    // A whole line in bold over a paragraph is a name too: who speaks
    else if (block.isStrong && blocks[i + 1]?.kind === 'paragraph') begin({ as: 'p', html });
    else {
      if (!walk) begin();
      walk.blocks.push(block);
    }
  });
  return way;
}

/** Whether a stroke is brushed between two of them: a rest is a pause already, and a chapter leads into its first walk. The last words always have one. */
export const isPause = (before, after) => after.kind === 'end' || (before?.kind === 'walk' && after.kind !== 'rest');
