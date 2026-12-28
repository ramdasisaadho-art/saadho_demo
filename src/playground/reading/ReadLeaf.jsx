import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { doored } from '#components/talks/read/Doored.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { marksOf } from '#components/talks/read/piecesOf.js';
import { Hold, Leave, Other, ReadingSheet, ToNow } from '#components/talks/read/sheet/ReadingSheet.jsx';
import { pageOf, usePages } from './usePages.js';
import { useReadingSheet } from '#components/talks/read/sheet/useReadingSheet.js';
import { useSteps } from './useSteps.js';
import { Valley } from './Valley.jsx';
import { Find } from './Find.jsx';
import { FineRing } from '#studies/talk/FineRing.jsx';
import './read-leaf.css';

/** A sentence as it is measured: in the paragraph it belongs to, as Leaf draws it. */
function write(words, piece) {
  const isNew = piece.opens || !words.lastChild;
  const p = isNew ? words.appendChild(document.createElement('p')) : words.lastChild;
  p.append(`${piece.text} `);
}

/**
 * A page of a book. The film is its picture, the words stand round it, a whole page of them, and the valley is painted at its foot,
 * all of it, as a book ends a chapter. Nothing scrolls: as he comes to the page's end it turns, and the next one's ink
 * comes. The brush goes under what is being said.
 */
function LeafSheet(given) {
  const back = useRef(null);
  const by = useRef(null);
  const toNow = useCallback(() => back.current?.(), []);
  const step = (n) => () => by.current?.(n);
  const reading = useReadingSheet(given, { toNow, opened: toNow, keys: { ArrowLeft: step(-1), ArrowRight: step(1), PageUp: step(-1), PageDown: step(1) } });
  const { pieces, now, looked, isFinding, isOpen, place } = reading;
  const { words, text, painting, find } = given;
  const room = useRef(null);
  const measure = useRef(null);
  const { pages, laid } = usePages(measure, pieces, write);
  const most = (pages?.length ?? 1) - 1;
  const own = pages ? pageOf(pages, now) : 0;
  const steps = useSteps({ room, now: own, most, isOn: isOpen && !isFinding });
  useLayoutEffect(() => {
    back.current = steps.back;
    by.current = steps.step;
  });
  const at = isFinding && looked && pages ? pageOf(pages, looked.piece) : steps.at;
  const isAway = at !== own && !isFinding;

  return (
    <ReadingSheet reading={reading} className="read-leaf">
      <Valley painting={painting} className="read-leaf__valley" />
      <div className="read-leaf__room" ref={room} data-said-room>
        <div className="read-leaf__page" aria-hidden="true">
          <div className="read-leaf__film read-leaf__film--lies" ref={place} />
        </div>
        <div className="read-leaf__page read-leaf__page--measure t-highlight" ref={measure} aria-hidden="true" lang={text.language}>
          <div className="read-leaf__film" />
          <div data-words />
          <span className="read-leaf__letters" data-letters>A few letters, as he says: अब कहो</span>
        </div>
        {pages && pieces && (
          <Turning name={`${text.language} ${pages[at]} ${pages[at + 1]}`}>
            <Leaf reading={reading} laid={laid} from={pages[at]} to={pages[at + 1] ?? pieces.length} />
          </Turning>
        )}
        <button type="button" className="read-leaf__turn read-leaf__turn--back reading__hand" aria-label={words.pageBefore} disabled={at === 0} onClick={() => steps.step(-1)}>
          <ArrowIcon />
        </button>
        <button type="button" className="read-leaf__turn reading__hand" aria-label={words.pageAfter} disabled={at === most} onClick={() => steps.step(1)}>
          <ArrowIcon />
        </button>
      </div>
      <div className="read-leaf__head reading__hand">
        <Hold reading={reading} Face={FineRing} className="read-leaf__hold" />
        {isAway ? <ToNow reading={reading} onBack={steps.back} /> : <Find reading={reading} />}
        {!find.isOpen && !isAway && <Other reading={reading} />}
        <Leave reading={reading} className="read-leaf__leave" />
      </div>
    </ReadingSheet>
  );
}

/** The words of one page, in their paragraphs, with the flame in the margin at what is being said. laid: they lie otherwise now (usePages) */
function Leaf({ reading, laid, from, to }) {
  const { given, pieces, now, marks, looked, press } = reading;
  const { words, text } = given;
  const flame = useRef(null);
  const isHere = now >= from && now < to;
  useLayoutEffect(() => {
    if (!isHere) return;
    const mark = flame.current;
    const page = mark.parentElement;
    const put = () => {
      const line = page.querySelector('.is-now')?.getClientRects()[0];
      if (!line) return;
      const [column, all] = [line.left, page.getBoundingClientRect()];
      const wide = (all.width - parseFloat(getComputedStyle(page).columnGap || 0)) / 2;
      const isSecond = getComputedStyle(page).columnCount === '2' && column - all.left > wide;
      mark.style.translate = `${isSecond ? all.width - wide : inset(page, line, all)}px ${line.top - all.top + line.height / 2}px`;
    };
    put();
    const seen = new ResizeObserver(put);
    seen.observe(page);
    return () => seen.disconnect();
  }, [now, isHere, text.language, laid]);

  const paragraphs = [];
  for (let n = from; n < to; n++) {
    if (pieces[n].opens || !paragraphs.length) paragraphs.push([]);
    paragraphs.at(-1).push(n);
  }
  return (
    <div className="read-leaf__page t-highlight" lang={text.language}>
      <div className="read-leaf__film" />
      <div>
        {paragraphs.map((those) => (
          <p key={those[0]}>
            {those.map((n) => (
              <span
                key={n}
                data-piece={n}
                className={cx('read-leaf__said', n === now && 'is-now')}
                aria-current={n === now || undefined}
                role="button"
                tabIndex={n === now || (!isHere && n === from) ? 0 : -1}
                onClick={() => window.getSelection().isCollapsed && press(n)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') press(n);
                  const next = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                  const other = next && e.currentTarget.closest('.read-leaf__page').querySelector(`[data-piece="${n + next}"]`);
                  if (!other) return;
                  e.preventDefault();
                  other.focus({ preventScroll: true });
                }}
              >
                <span className="visually-hidden">{say(words.playFrom, { time: timeOf(pieces[n].at) })}: </span>
                {marks.has(n) ? <Marked text={pieces[n].text} marks={marksOf(marks, n)} at={looked?.piece === n ? looked.n : undefined} /> : pieces[n].text}
              </span>
            )).flatMap((one) => [one, ' '])}
          </p>
        ))}
      </div>
      <span ref={flame} className={cx('read-leaf__flame', isHere && 'is-lit')} aria-hidden="true">
        <Ornament name="flame" />
      </span>
    </div>
  );
}

/** Where the words begin on the line: beside the film, at its side. */
function inset(page, line, all) {
  const film = page.querySelector('.read-leaf__film').getBoundingClientRect();
  const isBeside = getComputedStyle(page.querySelector('.read-leaf__film')).float !== 'none' && line.top < film.bottom;
  return isBeside ? film.right - all.left + parseFloat(getComputedStyle(page.querySelector('.read-leaf__film')).marginRight) : 0;
}

/** A page that gives way to another where it lies: the ink of the one goes, then the other's comes, from its head down. */
function Turning({ name, children }) {
  const [shown, setShown] = useState([{ name, children }]);
  const last = shown.at(-1);
  if (last.name !== name) setShown([last, { name, children }]);
  return shown.map((one) => (
    <div key={one.name} className={cx('read-leaf__leaf', one.name !== name && 'is-turned')} inert={one.name !== name}>
      {one.name === name ? children : one.children}
    </div>
  ));
}

export const ReadLeaf = doored(LeafSheet);
