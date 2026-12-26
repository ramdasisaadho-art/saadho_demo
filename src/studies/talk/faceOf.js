// Where in each still the square round his face begins, in % of the room it has (0 is the left edge)
import faces from '../talks/faces.json';

/** How wide a square is of a 16:9 picture. */
const SQUARE = 9 / 16;

/** How far across a talk's still his face is, 0 to 1: the middle, where it isn't noted. */
export const faceOf = ({ id }) => Number((SQUARE / 2 + ((faces[id] ?? 50) / 100) * (1 - SQUARE)).toFixed(3));
