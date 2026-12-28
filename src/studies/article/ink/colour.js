/** A colour, however it is written, as numbers: [red, green, blue], each 0 to 255. */
export function colourOf(written) {
  const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
  context.fillStyle = written;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
}

/** Two of them mixed: share, 0 to 1, of the second. */
export const mixed = (one, other, share) => one.map((n, i) => n + (other[i] - n) * share);
