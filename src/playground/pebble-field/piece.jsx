import { useEffect, useRef } from 'react';
import { parse } from 'yaml';
import talks from '/content/site/talks.yaml?raw';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './pebble-field.css';

const words = parse(talks);

/* TODO(component, low): `uses` says that `middle` is on the site, but what is seen is the drawing it was chosen by, not
   BarPebble and PebbleField. So the playground and the board show an old state as the real one (AGENTS.md 9, 5). Take
   `middle` from sections/Talks/bar. The same is so of `places` in playground/subjects/piece.jsx. */
/**
 * The pebble in the header and its search, drawn three ways. `middle` is the one the pebble has: it lives in
 * src/sections/Talks/bar (BarPebble, PebbleField), where the magnifier stands first at rest too; this is the drawing it was chosen by.
 */
const drawn = (way) => ({ go, isOpen, asked = '' }) => {
  const field = useRef(null);
  useEffect(() => {
    if (!isOpen && document.activeElement === field.current) field.current.blur();
  }, [isOpen]);
  const fold = () => go(asked ? 'folded, with words' : 'at rest');
  return (
    <div className="pebble-field" data-way={way} data-open={isOpen || undefined} data-asked={asked ? '' : undefined}>
      <span className="pebble-field__paper" />
      <span className="pebble-field__rests" inert={isOpen || Boolean(asked)}>
        <span className="t-heading">2026 <PenIcon name="down" /></span>
        <span className="t-body-s">{words.subjects.every} <PenIcon name="down" /></span>
      </span>
      <button type="button" className="pebble-field__sign" aria-label={words.search.open} onClick={() => (go('open'), field.current.focus())}>
        <PenIcon name="search" />
      </button>
      <span className="pebble-field__row">
        <input ref={field} className="t-body" aria-label={words.search.label} placeholder={isOpen ? words.search.placeholder : ''} value={asked} onFocus={() => !isOpen && go(asked ? 'written' : 'open')} onChange={() => go('written')} />
        {way === 'line' && <BrushLine />}
      </span>
      <button type="button" className="pebble-field__stop" aria-label={words.search.stop} inert={!isOpen && !asked} onClick={isOpen ? fold : () => go('at rest')}>
        <PenIcon name="close" />
      </button>
    </div>
  );
};

export default {
  part: ['talks/pill'],
  tab: 'The field that opens',
  names: { middle: 'Grows wide from the middle', line: 'With the brush’s line', within: 'Stays as wide as the pill' },
  notes: {
    middle: 'Press the pill: it grows to both sides from its middle until there is room to write. Watch that the lens and the × arrive calmly.',
    line: 'It grows the same way, and a brush line is drawn under the words: it says that one writes here.',
    within: 'It opens without growing, so nothing in the header moves. Look whether longer words have enough room.',
  },
  tile: { width: 560, state: 'open' },
  uses: { middle: ['/talks', '/study/talks?bar=pebble'] },
  on: ['paper', 'sand'],
  states: {
    'at rest': {},
    open: { isOpen: true },
    written: { isOpen: true, asked: 'bakti' },
    'folded, with words': { asked: 'bakti' },
  },
  ways: [['at rest', 'open'], ['open', 'at rest'], ['written', 'folded, with words'], ['folded, with words', 'written'], ['folded, with words', 'at rest']],
  wide: true,
  versions: { middle: drawn('middle'), line: drawn('line'), within: drawn('within') },
};
