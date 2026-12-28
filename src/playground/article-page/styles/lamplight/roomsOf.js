/*
  An article's blocks as the rooms one goes through by lamplight:

    { kind: 'lesson', name, blocks }   name: { as, html, id }, if it has one
    { kind: 'chapter', html, id }      a part's name, where there are smaller ones under it
    { kind: 'alone', block }           a quotation, a verse or a photo, by itself in the dark
    { kind: 'end', blessing, signedBy }
*/
const ALONE = new Set(['quotation', 'verse', 'photo']);

export function roomsOf(blocks) {
  const lessons = blocks.some(({ kind }) => kind === 'small-heading') ? 'small-heading' : 'heading';
  const rooms = [];
  let lesson;
  const set = (room) => {
    rooms.push(room);
    lesson = undefined;
  };
  const begin = (name) => {
    lesson = { kind: 'lesson', name, blocks: [] };
    rooms.push(lesson);
  };

  blocks.forEach((block, i) => {
    const { kind, html, id } = block;
    if (kind === lessons) begin({ as: kind === 'heading' ? 'h2' : 'h3', html, id });
    else if (kind === 'heading') set({ kind: 'chapter', html, id });
    else if (kind === 'signature') set({ kind: 'end', blessing: block.blessing, signedBy: block.name });
    else if (ALONE.has(kind)) set({ kind: 'alone', block });
    else if (kind === 'stroke') lesson = undefined;
    // A whole line in bold over a paragraph is a name too: who speaks
    else if (block.isStrong && blocks[i + 1]?.kind === 'paragraph') begin({ as: 'p', html });
    else {
      if (!lesson) begin();
      lesson.blocks.push(block);
    }
  });
  return rooms;
}
