import { useCallback, useEffect, useRef, useState } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { CONTEXT, TALKS } from './talks.js';
import './among.css';

const [, ONE] = TALKS;
const wanted = (open) => ({ one: [ONE.id], all: TALKS.map(({ id }) => id) })[open] ?? [];

/**
 * A card among its neighbours: one over it, and the others under it. A state opens the second (or all) by a press on
 * its own "Details", so that what is seen is what a page shows. Any other can be pressed too.
 */
export function Among({ Card, open, go }) {
  const list = useRef(null);
  const [opened, setOpened] = useState(() => new Set(wanted(open)));

  useEffect(() => {
    // After React's own turn: the card's press changes the page at once
    let isLeft = false;
    queueMicrotask(() => {
      if (isLeft) return;
      const now = new Set(wanted(open));
      for (const { id } of TALKS) {
        const button = list.current.querySelector(`[data-talk="${id}"] .still-turn`);
        if (now.has(id) !== (button.getAttribute('aria-expanded') === 'true')) button.click();
      }
    });
    return () => (isLeft = true);
  }, [open]);

  const turn = useCallback(
    (id) => {
      setOpened((was) => {
        const now = new Set(was);
        if (!now.delete(id)) now.add(id);
        return now;
      });
      if (id === ONE.id) go(opened.has(id) ? 'closed' : 'open');
    },
    [go, opened],
  );
  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className="among">
        <div className={cx('among__list', Card.list)} ref={list}>
          {TALKS.map((talk, i) => (
            <Card key={talk.id} talk={talk} isOpen={opened.has(talk.id)} onTurn={() => turn(talk.id)} soon={i < 3} isRight={i % 2 > 0} row={Math.floor(i / 2) + 1} column={(i % 2) + 1} />
          ))}
        </div>
      </div>
    </TalksContext.Provider>
  );
}
