import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { useNavGives } from '#nav/useNavGives.js';
import { useGoneBy } from '#sections/Talks/find/useGoneBy.js';
import { useWayBack } from '#sections/Talks/find/useWayBack.js';
import { BarWords } from './BarWords.jsx';
import { YearsLeaf } from './YearsLeaf.jsx';
import './bar-pebble.css';

/** How much of the head must be in sight again before the header is back, in px. */
const BACK = 24;

/**
 * What stays at hand once the head has gone by, as a small smooth pebble of paper in the middle of the
 * screen's top: the header draws aside and the films have the whole screen. On a laptop the header comes back
 * on the way up, and the pebble makes room for it; a phone has the site in its bottom bar.
 * What it is given: src/sections/Talks/find/README.md, "The bar that stays"
 */
export function BarPebble({ head, instead, away, now, change, search, onChange, onSearch, onNear }) {
  const hydrated = useHydrated();
  const compact = useMediaQuery(NAV_COMPACT);
  const on = useGoneBy(head, { back: BACK, goes: instead }) && !away;
  const under = useWayBack(!compact) && !compact;
  useNavGives(on && !under ? 'all' : null);
  if (!hydrated) return null;
  return createPortal(
    <div className={cx('bar-pebble', on && 'is-on', under && 'is-under')} inert={!on}>
      <BarWords className="bar-words--paper" now={now} change={change} onChange={onChange} />
      <button type="button" className="bar-pebble__search" aria-label={search} onPointerDown={onNear} onClick={onSearch}>
        <PenIcon name="search" />
      </button>
    </div>,
    document.body,
  );
}
BarPebble.inHeader = true;
BarPebble.Years = YearsLeaf;
