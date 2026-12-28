import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { useStroke } from '#sections/parts/list/find/useStroke.js';
import { arrowsAlong } from '#sections/parts/list/find/arrowsAlong.js';
import { useWordsMove } from './useWordsMove.js';
import { Word } from './Word.jsx';
import './chooser.css';

const STANDS = { isNow: true };

/**
 * The row of words, and what it opens into: one thing. Its last word opens it, and is the × then.
 * row:    the words in it just now, [{ key, name, isTopic, opens, begins }], `begins`: on a line of its own;  pen: the one the brush's line is under
 * open:   what is open, or null;  view: what decides where the words stand (useWordsMove), `open` unless it is said
 * press(key), toggle(), close()
 * into(key): the word of the open row that holds this one
 * every:  { name, short, key }: the last word as it rests; with a key it is a subject, chosen here
 * beads:  on the painting: beads of dark glass
 * rowRef: the row's list, for a design that draws it aside
 * children(go): what unfolds under the row, its words pressed with `go`
 */
export function Chooser({ words, row, pen, open, view = open, press, toggle, close, into, every, beads, rowRef, className, children }) {
  const root = useRef(null);
  const own = useRef(null);
  const line = rowRef ?? own;
  const pressed = useRef(null);
  const carried = useRef(false);
  const stood = useRef(null);
  // Every word that has stood in the row stays, unseen: it goes softly, and may come again
  const [met, setMet] = useState(row);
  if (row.some(({ key }) => !met.some((one) => one.key === key))) setMet([...met.filter(({ key }) => !row.some((one) => one.key === key)), ...row]);
  const inRow = new Set(row.map(({ key }) => key));
  const isOpen = open !== null;
  const last = every.key ?? 'every';
  const go = (key) => {
    pressed.current = key;
    press(key);
  };
  useFollow(root, pressed, isOpen);

  useInSight(line, isOpen && row.some(({ key }) => key === open) ? open : null, isOpen);
  useWordsMove(root, { pressed: () => pressed.current, into, told: `${view}|${[...inRow]}|${last}` });
  // The brush's line comes along with a word that is brought here from elsewhere
  useBrought(carried, stood, inRow, line, pen);
  useStroke(line, pen, STANDS, undefined, false, carried);
  useEscape(isOpen, close);

  return (
    <div className={cx('chooser', beads && 'chooser--beads', isOpen && 'is-open', className)} ref={root}>
      <div className="chooser__line">
        <ul className="chooser__row no-bar" ref={line} onKeyDown={arrowsAlong} aria-label={words.search.subjects}>
          {[...row, ...met.filter(({ key }) => !inRow.has(key))].map((item) => (
            <Fragment key={item.key}>
              {item.begins && inRow.has(item.key) && <li className="chooser__turn" aria-hidden="true" />}
              <Word item={item} on={item.key === pen} open={item.key === open} away={!inRow.has(item.key)} onPress={go} />
            </Fragment>
          ))}
        </ul>
        <button
          type="button"
          className={cx('chooser__every t-body-s', every.key && !isOpen && 'is-on')}
          aria-expanded={isOpen}
          onClick={() => {
            pressed.current = null;
            toggle();
          }}
        >
          <span className="chooser__every-word" key={last} data-key={last} data-away={isOpen || undefined}>
            <span className={cx(every.short && 'chooser__long')}>{every.name}</span>
            {every.short && <span className="chooser__short">{every.short}</span>}
            <PenIcon name="down" />
          </span>
          <span className="chooser__close">
            <span className="visually-hidden">{isOpen && words.subjects.close}</span>
            <PenIcon name="close" />
          </span>
        </button>
      </div>
      {children?.(go)}
    </div>
  );
}

/**
 * Says of `carried` whether the word the pen is under is itself on its way, or has only now come into the row: the
 * brush's line comes to light under it then and goes along, instead of being drawn there from another word.
 */
function useBrought(carried, stood, inRow, line, pen) {
  useLayoutEffect(() => {
    const before = stood.current;
    stood.current = { inRow, pen };
    const word = pen && line.current.querySelector(`[data-key="${CSS.escape(pen)}"]:not([data-away])`);
    carried.current = Boolean(before && word) && before.pen !== pen && (!before.inRow.has(pen) || !['none', '0px'].includes(getComputedStyle(word).translate));
    if (carried.current) word.firstElementChild.animate({ opacity: [0, 1] }, { duration: ms('--dur-quick'), easing: token('--ease-tone'), pseudoElement: '::after' });
  });
}

/** Where the row is drawn aside, the open word stands in the middle of it: at once as the row opens, else it is walked
    to. Closed, the row is at its beginning. */
function useInSight(line, key, isOpen) {
  const was = useRef(isOpen);
  useLayoutEffect(() => {
    const opens = isOpen && !was.current;
    const closes = !isOpen && was.current;
    was.current = isOpen;
    const row = line.current;
    if (closes) row.scrollTo({ left: 0, behavior: 'instant' });
    const word = key && row.querySelector(`[data-key="${CSS.escape(key)}"]`);
    if (!word || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: word.offsetLeft - (row.clientWidth - word.offsetWidth) / 2, behavior: opens || prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [line, key, isOpen]);
}

/** As it closes, the keyboard goes along with the word that was pressed to where it stands now, or back to what opened it. */
function useFollow(root, pressed, isOpen) {
  const was = useRef({ isOpen });
  useLayoutEffect(() => {
    const closes = was.current.isOpen && !isOpen;
    was.current = { isOpen };
    if (!closes || !root.current.contains(document.activeElement)) return;
    const word = [...root.current.querySelectorAll('[data-key]')].find((el) => el.dataset.key === pressed.current && !el.closest('[data-away]'));
    (word?.closest('button') ?? word?.querySelector('button') ?? root.current.querySelector('.chooser__every')).focus({ preventScroll: true });
  }, [root, pressed, isOpen]);
}
