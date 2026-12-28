/*
  `sizes` for a picture that fills its box (`object-fit: cover`). The browser asks how wide the picture is drawn, and one that is cut at
  its sides is drawn wider than its box: a photograph across a phone held upright, three times as wide.
  A phone's pixels are so small (three to one of CSS's) that nobody sees whether the picture has every one of them: there it is asked for
  smaller, by `dense`.
*/

const DENSE = '(min-resolution: 2.5dppx)';
const ratioOf = ({ width, height }) => (width && height ? width / height : 1);
const round = (n) => Number(n.toFixed(3));
const both = (drawn, dense) => `${DENSE} calc(${dense} * ${drawn}), ${drawn}`;

/** In a box whose width and height go their own ways: coverSizes(photo, '100vw', '100vh'). photo: { width, height } */
export const coverSizes = (photo, width, height, dense = 0.8) => both(`max(${width}, ${round(ratioOf(photo))} * ${height})`, dense);

/** How much wider than its box a picture is drawn where the box has a shape, its width by its height: 1, or more. */
export const cutBy = (photo, shape) => round(Math.max(1, ratioOf(photo) / shape));
