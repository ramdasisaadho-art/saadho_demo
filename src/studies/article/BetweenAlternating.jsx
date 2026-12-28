import { InkMark } from '#components/articles/ink/InkMark.jsx';
import { dry } from '#components/articles/look/BetweenDry.jsx';

/** Every second one from right to left. */
function alternating(nth) {
  const mark = dry(nth);
  if (nth % 2 === 1) return mark;
  return { ...mark, layers: mark.layers.map(({ at, ...layer }) => ({ ...layer, at: (x, y) => at(-x, y) })) };
}

/** The dry stroke of the page (components/articles/look/BetweenDry.jsx), once from left to right and once from right to left, as a hand goes there and back. */
export const BetweenDryAlternating = ({ drawn, nth }) => <InkMark paint={alternating} nth={nth} drawn={drawn} />;
