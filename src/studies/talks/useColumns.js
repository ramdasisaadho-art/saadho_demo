import { useCallback, useLayoutEffect, useRef } from 'react';
import { cardsOf } from '#components/talks/rows/settle.js';

/** How many columns one that has grown stands over. CSS says the same: `grid-column-end: span 2`. */
const GROWN = 2;

/**
 * Columns that flow each on their own, of one list whose order (to read, to Tab) goes across: an item that
 * opens moves only what is under it in its column. CSS says how many there are; the items stand all in
 * its first row, each in its --column and as far down as is measured here (--top), once the list is
 * marked data-flows. Before that, and in one column, the list is an ordinary grid.
 *
 * As long as nothing is open the items stand in rows, as in the grid: those side by side take the height
 * of the tallest. What an open one took when it was folded is remembered, so its neighbours' columns
 * don't move as it opens.
 *
 * One may grow over two columns, from where it stands: over its own and the next, or the one before where
 * there is no next. What stood in that place, and all under it, goes down under it, each in its column, and
 * they stand in rows of two there. The third column stays. One left over at their end goes to the column
 * that is shortest.
 *
 * list: a ref to the list, its children the items; `is-open` on one that is open. A cell of the head's
 *       (TalkList) keeps its place, while it has one: the last of the first row, or a row of its own over them.
 *       A first talk that stands large over the whole row is over them too, and a cell then stands on it
 * Returns { flow(): places them anew, for one that grows without the list being drawn;
 *           inTheWay(item): those that are open over an item, in the columns it would grow over. Unless they
 *           fold it can't stand there without a hole beside it }
 */
export function useColumns(list) {
  // By item: { height, width }, as it last was folded
  const folded = useRef(new WeakMap());
  // As they last were placed: { items, columns }
  const placed = useRef({ items: [], columns: 1 });

  const flow = useCallback(() => {
    // An item left in a column that is no longer there would still be counted as one
    list.current.removeAttribute('data-flows');
    const { gridTemplateColumns, rowGap } = getComputedStyle(list.current);
    const widths = gridTemplateColumns.split(' ').map(parseFloat);
    const columns = widths.length;
    const gap = parseFloat(rowGap) || 0;
    const items = cardsOf(list.current).map((el) => {
      const { height, width } = el.getBoundingClientRect();
      const grown = columns > 1 && getComputedStyle(el).gridColumnEnd === `span ${GROWN}`;
      const open = el.classList.contains('is-open');
      if (!open && !grown) folded.current.set(el, { height, width });
      const rest = folded.current.get(el);
      return { el, open, grown, height, atRest: rest && Math.abs(rest.width - widths[0]) < 1 ? rest.height : 0 };
    });
    let over = 0;
    const large = getComputedStyle(items[0].el).gridColumnEnd === '-1';
    const cell = items.findIndex(({ el }) => el.classList.contains('talk-list__cell'));
    if (cell >= 0) {
      const [own] = items.splice(cell, 1);
      const { display, gridColumnStart } = getComputedStyle(own.el);
      if (gridColumnStart === '1') over = own.height + gap;
      else if (display !== 'none' && !large) items.splice(columns - 1, 0, { ...own, stays: true });
    }
    if (large) over += items.shift().height + gap;
    const down = Array(columns).fill(over);
    const put = ({ el, open, height }, column, row) => {
      el.style.setProperty('--column', column + 1);
      el.style.setProperty('--top', `${down[column]}px`);
      down[column] += gap + (open ? height : Math.max(...row.map(({ atRest }) => atRest)));
    };

    const big = items.findIndex(({ grown }) => grown);
    const from = big < 0 ? 0 : beginsAt(items, big, columns);
    const under = Array.from({ length: big < 0 ? 0 : GROWN }, () => []);
    items.forEach((item, i) => {
      const at = i % columns;
      const row = items.slice(i - at, i - at + columns);
      const isUnder = under[at - from] && i >= big - (big % columns);
      if (!isUnder) put(item, at, row);
      else if (i !== big) under[at - from].push(item);
    });
    if (big >= 0) {
      const { el, height } = items[big];
      const top = Math.max(...down.slice(from, from + GROWN));
      el.style.setProperty('--column', from + 1);
      el.style.setProperty('--top', `${top}px`);
      down.fill(top + height + gap, from, from + GROWN);
      for (let r = 0; under.some((own) => own[r]); r++) {
        const row = under.map((own) => own[r]).filter(Boolean);
        if (row.length === GROWN) row.forEach((item, i) => put(item, from + i, row));
        else put(row[0], down.indexOf(Math.min(...down)), row);
      }
    }
    placed.current = { items, columns };
    list.current.setAttribute('data-flows', '');
  }, [list]);

  const inTheWay = useCallback((el) => {
    const { items, columns } = placed.current;
    const i = items.findIndex((item) => item.el === el);
    if (i < 0 || columns === 1) return [];
    const from = beginsAt(items, i, columns);
    return items.filter(({ open }, k) => open && k < i - (i % columns) && k % columns >= from && k % columns < from + GROWN).map((item) => item.el);
  }, []);

  // With every drawing, before it is seen; and as widths, fonts and words change the heights
  useLayoutEffect(flow);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(flow);
    const items = () => {
      watch.disconnect();
      cardsOf(list.current).forEach((el) => watch.observe(el));
    };
    items();
    const more = new MutationObserver(items);
    more.observe(list.current, { childList: true });
    return () => {
      watch.disconnect();
      more.disconnect();
    };
  }, [list, flow]);
  return { flow, inTheWay };
}

/** The first of the columns an item grows over: its own, or the one before, at the end of a row or beside the head's cell. */
function beginsAt(items, i, columns) {
  const at = i % columns;
  const isLast = at + GROWN > columns || items[i + 1]?.stays;
  return Math.max(0, isLast ? at + 1 - GROWN : at);
}
