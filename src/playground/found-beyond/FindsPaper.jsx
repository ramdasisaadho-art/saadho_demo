import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { FindsFoot, FindsHead } from '#studies/talks/found/FindsHead.jsx';
import { FoundMeta, FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { useMoreSaid } from '#studies/talks/found/MoreSign.jsx';
import { hasFinds, Told } from '#studies/talks/found/Told.jsx';
import { useFinds } from '#sections/Talks/found/useFinds.js';
import { useFoundFilm } from '#studies/talks/found/useFoundFilm.js';
import { useSteady } from '#sections/Talks/found/useSteady.js';
import { Why } from '#studies/talks/found/Why.jsx';
import { glide } from './glide.js';
import './finds-paper.css';

/** How far round the paper its shadow reaches, which its cut leaves whole. */
const ROUND = 40;
const cut = (foot) => `inset(${-ROUND}px ${-ROUND}px ${foot}px)`;
const cutOf = (el) => Math.max(0, parseFloat(getComputedStyle(el).clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0);
const seenOf = (el) => el.offsetHeight - cutOf(el);

/**
 * What is found as films in a grid, each with a slip of paper under its title that says why it is here. Pressed, the
 * slip grows into a paper under the whole row, joined to its film: all that was found in it. The film plays above it,
 * where it stood. The row stays as it is, and what is under it glides down. Its props: src/sections/Talks/found/README.md
 */
export function FindsPaper(props) {
  const { talk } = props;
  const answer = useSteady(props.answer);
  const list = useRef(null);
  const columns = useColumnCount(list);
  // open: whose paper is open;  leaving: { id, top }, the one that is folding, and where it lay
  const [{ open, leaving }, set] = useState({ open: null, leaving: null });
  const cutting = useRef(null);

  const rowOf = (id) => Math.floor(answer.list.findIndex((hit) => hit.id === id) / columns);
  const paperOf = (id) => id && list.current.querySelector(`[data-paper="${CSS.escape(id)}"]`);

  function turn(id) {
    const old = paperOf(open);
    const inRow = open && id && rowOf(open) === rowOf(id);
    // What is seen of a paper just now: one that is turned on its way goes on from there
    const from = inRow ? seenOf(old) : id && id === leaving?.id ? seenOf(paperOf(id)) : 0;
    const left = old && !inRow && { id: open, top: old.offsetTop, seen: seenOf(old) };
    cutting.current?.forEach((one) => one.cancel());
    const card = list.current.querySelector(`[data-card="${CSS.escape(id ?? open)}"]`);
    const pace = id ? '--open' : '--close';
    glide(list.current, () => set({ open: id, leaving: left || null }), {
      pace,
      holds: card,
      // So that the paper is seen, but never the film pushed out over the top
      into: (top) => {
        if (!id) return top;
        const css = getComputedStyle(card);
        const long = card.offsetHeight + paperOf(id).offsetHeight;
        return Math.min(top, Math.max(parseFloat(css.scrollMarginTop), window.innerHeight - parseFloat(css.scrollMarginBottom) - long));
      },
    });
    const { ms: duration, css: easing } = paceOf(list.current, pace);
    const isStill = prefersReducedMotion();
    const unfolds = (el, a, b) =>
      isStill
        ? el.animate({ opacity: a > b ? [0, 1] : [1, 0] }, { duration: ms('--dur-slow'), easing: token('--ease-tone'), fill: 'both' })
        : el.animate({ clipPath: [cut(a), cut(b)] }, { duration, easing, fill: 'both' });
    cutting.current = [];
    if (id) {
      const paper = paperOf(id);
      const all = paper.offsetHeight;
      const opens = unfolds(paper, all - from, -ROUND);
      opens.finished.then(() => opens.cancel(), () => {});
      cutting.current.push(opens);
    }
    if (left) {
      const paper = paperOf(left.id);
      const folds = unfolds(paper, paper.offsetHeight - left.seen, paper.offsetHeight);
      folds.finished.then(() => flushSync(() => set((now) => ({ ...now, leaving: null }))), () => {});
      cutting.current.push(folds);
    }
  }

  return (
    <section className="finds-paper found-ink">
      <FindsHead {...props} />
      <div className="finds-paper__list" ref={list}>
        {answer.list.map((hit, i) => (
          <FoundOnPaper
            key={hit.id}
            hit={hit}
            talk={talk(hit.id)}
            asked={answer.asked}
            row={Math.floor(i / columns)}
            edge={cx(i % columns === 0 && 'at-start', i % columns === columns - 1 && 'at-end')}
            isOpen={open === hit.id}
            left={leaving?.id === hit.id ? leaving : null}
            turn={turn}
          />
        ))}
      </div>
      <FindsFoot {...props} inside={list} />
    </section>
  );
}
FindsPaper.few = (wide) => (wide ? 9 : 8);
FindsPaper.saysSubjects = true;

/** A card, and after it in the page its paper, which lies under its row. */
function FoundOnPaper({ hit, talk, asked, row, edge, isOpen, left, turn }) {
  const { words } = useTalksContext();
  const id = useId();
  const card = useRef(null);
  const slip = useRef(null);
  const paper = useRef(null);
  const byKeys = useRef(false);
  const finds = useFinds(hit, talk, asked);
  const moreSaid = useMoreSaid();
  const isThere = isOpen || Boolean(left);
  const { film, ...told } = useFoundFilm(talk, finds, { isRead: isThere });
  useEffect(() => {
    if (isOpen && byKeys.current) paper.current.focus({ preventScroll: true });
  }, [isOpen]);
  // The moments are under the film: what is pressed there is to be seen
  function goTo(at) {
    told.goTo(at);
    card.current.querySelector('.paper-card__film').scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }
  const close = () => {
    slip.current.focus({ preventScroll: true });
    turn(null);
  };
  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    e.stopPropagation();
    close();
  };
  return (
    <>
      <article className={cx('paper-card', edge, isOpen && 'is-open')} data-card={hit.id} ref={card} style={{ order: row * 2 }} onKeyDown={onKeyDown}>
        <div className="paper-card__film">
          <Film {...film} />
        </div>
        <div className="paper-card__words">
          <FoundTitle talk={talk} marks={finds.title} why={`${id}why`} />
          <FoundMeta talk={talk} />
        </div>
        <button
          type="button"
          className="paper-card__slip"
          ref={slip}
          aria-expanded={isOpen}
          aria-controls={isThere ? `${id}paper` : undefined}
          onClick={(e) => {
            byKeys.current = !e.detail;
            if (isOpen) close();
            else turn(hit.id);
          }}
        >
          <Why why={finds.why} role="t-statement-s" id={`${id}why`} />
          <span className="paper-card__more t-meta">
            <span>{isOpen ? words.subjects.close : moreSaid(finds.more)}</span>
            <PenIcon name="down" />
          </span>
        </button>
      </article>
      {isThere && (
        <div
          className={cx('found-paper', edge, left && 'is-leaving')}
          id={`${id}paper`}
          data-paper={hit.id}
          ref={paper}
          tabIndex={-1}
          role="group"
          aria-label={`${words.card.aboutTalk}: ${talk.title}`}
          inert={!isOpen}
          style={{ order: row * 2 + 1, top: left?.top }}
          onKeyDown={onKeyDown}
        >
          {hasFinds(finds) && <Told talk={talk} finds={finds} only="found" {...told} goTo={goTo} />}
          <Told talk={talk} finds={finds} only="about" />
        </div>
      )}
    </>
  );
}

/** How many columns a grid stands in just now, as its CSS says. */
function useColumnCount(ref) {
  const [columns, setColumns] = useState(1);
  useLayoutEffect(() => {
    const count = () => setColumns(getComputedStyle(ref.current).gridTemplateColumns.split(' ').length);
    count();
    const watch = new ResizeObserver(count);
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return columns;
}
