/** Where a <Person /> is in their scene and which way it opens, as PeopleRow takes it: at="27% 58%" is x 0.27, y 0.58. */
export function placed({ at, closer, opens, runsOut }) {
  const [x, y] = at.split(' ').map((part) => parseFloat(part) / 100);
  return { x, y, close: Number(closer), side: opens === 'right' ? 1 : 0, wide: runsOut === 'left' };
}
