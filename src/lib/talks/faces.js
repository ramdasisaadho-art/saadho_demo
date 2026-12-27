import squares from '#assets/talks/faces.json';

/*
  Where his face is in each talk's picture. The scripts note it as they cut the square picture round it
  (scripts/talks/stills.js), in assets/talks/faces.json, beside the pictures: a talk's name → where that square begins, in %
  of the way it could be moved along the wide one, 0 at its left edge, 100 at its right.
  For the build alone: each talk that needs it is given its own, and no page all of them.
*/

/** How wide the square is, of the 16:9 picture. */
const SQUARE = 9 / 16;

/** How far across a talk's picture his face is, 0 to 1; the middle, where it isn't noted. */
export const faceOf = (id) => Number((SQUARE / 2 + ((squares[id] ?? 50) / 100) * (1 - SQUARE)).toFixed(3));

/** A talk that knows where the face in its picture is: `face`. */
export const withFace = (talk) => ({ ...talk, face: faceOf(talk.id) });
