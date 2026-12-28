import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { beforeStepIn, theaterNow } from '#components/talks/theater/step.js';

/**
 * Which rows of a list are open (OpeningRow.jsx), or cards: { open: a Set of their ids, turn(id) }. Kept with the page's step in the browser's
 * history as it is left, so coming back from one's page finds them open, at the height the reader's place
 * was measured by (lib/keptPlace.js); a visit begins with none.
 * rows: those of this list, each with its `id`; there may be others beside it (a year's each), which say their own
 */
export function useOpenRows(rows) {
  const [open, setOpen] = useState(() => new Set());

  useLayoutEffect(() => {
    const { opened } = window.history.state ?? {};
    // Come back to from a theater that was loaded anew, it is a reload, whose place is left to us (theater/step.js)
    const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' || window.history.scrollRestoration === 'manual';
    if (opened && back) setOpen(new Set(opened));
  }, []);

  useEffect(() => {
    const leave = () => {
      // The step of a theater over this page is its talk's
      if (theaterNow()) return;
      const { opened = [], ...state } = window.history.state ?? {};
      const own = new Set(rows.map(({ id }) => id));
      window.history.replaceState({ ...state, opened: [...opened.filter((id) => !own.has(id)), ...[...open].filter((id) => own.has(id))] }, '');
    };
    window.addEventListener('pagehide', leave);
    const stop = beforeStepIn(leave);
    return () => {
      window.removeEventListener('pagehide', leave);
      stop();
    };
  }, [open, rows]);

  const turn = useCallback((id) => {
    setOpen((was) => {
      const now = new Set(was);
      if (!now.delete(id)) now.add(id);
      return now;
    });
  }, []);
  return { open, turn };
}
