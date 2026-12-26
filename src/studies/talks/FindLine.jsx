import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useHydrated, useMediaQuery } from '#lib/hooks.js';
import { useNavGives } from '#nav/useNavGives.js';
import { isPlainClick } from '#lib/links.js';
import { afterTransitions, ms, token } from '#lib/motion.js';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { SearchLine } from './SearchLine.jsx';
import { SubjectIndex } from './SubjectIndex.jsx';
import { WordLine } from './WordLine.jsx';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import { useUnfoldInPage } from './useUnfoldInPage.js';
import './find-line.css';

/** Where every subject has room in the page itself, and is no sheet. find-line.css asks the same. */
const IN_PAGE = '(min-width: 600px)';

/**
 * The head of the talks as one small line of words over the films: "All, Meditation, Love, Anger …", the one
 * on show with the brush's line under it. What is chosen elsewhere takes the line's last place, so nothing
 * else ever changes here, and "All" is the way back. At its end "Every subject" unfolds the whole index in
 * the page, and the films move down for it; on a phone, and from the bar, it is the sheet.
 * The search opens in the title's own row (SearchLine). The words and the films stay as they are until what is
 * typed has its answer; the field then stays at hand under the header. From the bar deep in the list it opens
 * there, and the page stays where it is.
 * large: what is looked for is written where the title stood, in its letters
 * The words are `line` in content/site/talks.yaml.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindLine({ words, subject, everything, saved, topics, index, among, ways, choose, count, search, tools, list, large }) {
  const hydrated = useHydrated();
  const inPage = useMediaQuery(IN_PAGE);
  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const place = useRef(null);
  const talks = useRef(null);
  const everyWord = useRef(null);
  const opener = useRef(null);
  const fold = useUnfoldInPage(place, head);
  const { drop } = fold;
  const finding = search.q !== null;
  const isOpen = fold.state === 'open';
  const pin = usePinned(head, finding, search.finds);
  // With a bar that is the header's own line, it stands there too, over the header's glass; opened from the
  // bar it has the words under it, on one paper with the header
  const { inHeader } = useBarContext().Bar;
  const deep = pin.name?.includes('is-deep');
  useNavGives(inHeader && finding && pin.name ? `logo middle end${deep ? ' paper' : ''}` : null);

  // One thing on show: the reader's own list, a subject, or several topics together (other heads choose so)
  const several = among && topics.filter((t) => among.includes(t.key));
  const one = (saved?.on && { key: 'saved', name: saved.name }) || subject || (several && { key: among.join(), name: several.map((t) => t.name).join(', ') });
  const all = new Map(topics.flatMap((t) => [t, ...t.tags]).map((s) => [s.key, s]));
  const offered = [{ ...everything, key: 'all', name: words.line.all }, ...words.line.words.map((key) => all.get(key)).filter(Boolean)];
  const set = ways.filter((way) => way.said);

  useFocusHome(head, opener, finding, one?.key);
  useLight(talks, [one?.key, ...ways.map((way) => way.value)].join());
  // Another list by another way (Back, the sheet), what is found, a narrow screen: the index has nothing to say there
  useLayoutEffect(() => {
    drop();
  }, [search.finds, inPage, one?.key, drop]);

  useEscape(isOpen || finding, () => {
    if (!isOpen) return search.close();
    everyWord.current.focus({ preventScroll: true });
    fold.close();
  });
  useLeftEmpty(head, finding && !search.q.trim(), search.close);

  const begin = () => {
    pin.look();
    search.open();
  };
  // Every subject folds away as the search begins
  const goSeek = useSeek({ ...search, open: isOpen ? () => fold.close(begin) : begin }, field);
  const seek = (e) => {
    opener.current = e.currentTarget;
    goSeek();
  };
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  /** A subject pressed while the index is open: it folds away as the talks change. */
  const folding = (one) => (isOpen ? { ...one, link: { ...one.link, onClick: (e) => isPlainClick(e) && fold.close(() => one.link.onClick(e)) } } : one);
  const every = (
    <>
      <span className="find-line__every-word">
        {words.subjects.every}
        <PenIcon name="down" />
      </span>
      <span className="find-line__every-word find-line__every-word--short">
        {words.line.more}
        <PenIcon name="down" />
      </span>
    </>
  );

  return (
    <div className={cx('find-line', 'container', finding && 'is-finding', search.finds && 'has-found', inHeader && 'is-in-header', pin.name)}>
      <div className="find-line__head" ref={head}>
        <div className="find-line__tools" data-part="find" data-part-in="line">{tools}</div>
        <SearchLine ref={field} {...{ words, search, choose }} subject={one} finding={finding} large={large} onOpen={seek} className="find-line__row">
          <h1 className="find-line__title t-title" tabIndex={-1}>
            <span aria-hidden={one ? true : undefined}>{words.heads.title}</span>
            {one && <span className="visually-hidden">{saved?.on ? one.name : `${words.sentence.talksOn} ${one.name}`}</span>}
          </h1>
          {set.length > 0 && (
            <p className="find-line__set t-body-s">
              {set.map((way) => (
                <button key={way.key} type="button" className="find-line__way arrive" onClick={() => choose({ [way.key]: null })}>
                  {way.said}
                  <PenIcon name="close" />
                  <span className="visually-hidden">: {words.sentence.takeOff}</span>
                </button>
              ))}
            </p>
          )}
        </SearchLine>
        {!search.finds && (
          <div className="find-line__line">
            <WordLine words={offered.map(folding)} other={one && !offered.some(({ key }) => key === one.key) ? one : null} label={words.search.subjects} className="find-line__words" />
            {/* Until the script is there, and without it, the word leads to the list at the page's foot */}
            {hydrated ? (
              <button
                type="button"
                className="find-line__every t-body-s"
                ref={everyWord}
                {...(inPage ? { 'aria-expanded': isOpen } : { 'aria-haspopup': 'dialog' })}
                onClick={inPage ? () => (isOpen ? fold.close() : fold.open()) : openSheet}
              >
                {every}
                <span className="find-line__every-word find-line__every-word--close">
                  {words.subjects.close}
                  <PenIcon name="close" />
                </span>
              </button>
            ) : (
              <a className="find-line__every t-body-s" href={`${everything.link.href}#every-subject`}>{every}</a>
            )}
          </div>
        )}
      </div>
      <div className="find-line__index" ref={place} data-fold={fold.state}>
        <div className="find-line__paper" inert={!isOpen}>
          {fold.state !== 'closed' && (
            <SubjectIndex
              {...{ words, ways, choose, count }}
              saved={saved && folding(saved)}
              topics={index.map((topic) => ({ ...folding(topic), tags: topic.tags.map(folding) }))}
              onDone={() => fold.close()}
            />
          )}
        </div>
      </div>
      <div className="find-line__talks" ref={talks}>{list()}</div>
      {fold.state !== 'closing' && (
        <StayingBar
          upwards
          instead={pin.name === 'is-leaving'}
          away={inHeader && finding}
          head={isOpen ? place : head}
          now={one?.name ?? words.heads.allTalks}
          every={words.subjects.every}
          search={words.search.open}
          onChange={openSheet}
          onNear={search.wake}
          onSearch={seek}
        />
      )}
      {hydrated && createPortal(<SubjectSheet wide controllerRef={sheet} topics={index} {...{ words, everything, saved, ways, choose, count }} />, document.body)}
    </div>
  );
}
FindLine.wide = true;
FindLine.keepsList = true;
FindLine.saysCount = true;
FindLine.tagLinks = true;

/** The same, what is looked for written where the title stood. */
export const FindLineTitle = Object.assign((props) => <FindLine {...props} large />, FindLine);

/**
 * The head stays under the header while it is searched in, wherever the page is. Returns
 *   name: what it is just now: 'is-pinned', it stands over the talks; 'is-deep', it came to the reader deep
 *         in the list, where the bar was; 'is-leaving', it gives that place back to the bar
 *   look(): before the search opens: is it out of sight?
 */
function usePinned(head, finding, finds) {
  const [over, setOver] = useState(false);
  // null, 'in' the search from the bar, or on the way 'out'
  const [deep, setDeep] = useState(null);
  if (deep === 'in' && finds) setDeep(null);
  if (!finding && deep === 'in') setDeep('out');
  if (!finding && over) setOver(false);

  useEffect(() => {
    if (!finding) return;
    // Pinned, its first pixel is over the edge
    const edge = parseFloat(token('--nav-h')) + 1;
    const watch = new IntersectionObserver(([e]) => setOver(e.intersectionRatio < 1 && e.boundingClientRect.top <= edge), { rootMargin: `${-edge}px 0px 0px 0px`, threshold: 1 });
    watch.observe(head.current);
    return () => watch.disconnect();
  }, [head, finding]);
  useEffect(() => {
    if (deep !== 'out') return;
    let here = true;
    afterTransitions(head.current).then(() => here && setDeep(null));
    return () => {
      here = false;
    };
  }, [head, deep]);

  return {
    name: deep === 'out' ? 'is-leaving' : cx((over || deep) && 'is-pinned', deep && 'is-deep') || undefined,
    look: () => setDeep(head.current.getBoundingClientRect().bottom <= parseFloat(token('--nav-h')) ? 'in' : null),
  };
}

/** An empty search closes as one leaves it: by a press elsewhere, by the keyboard, or as a phone's goes down. */
function useLeftEmpty(head, on, close) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!on) return;
    const within = head.current;
    let pressed = -Infinity;
    const press = (e) => {
      pressed = e.timeStamp;
      if (!within.contains(e.target)) latest.current();
    };
    const leave = (e) => {
      // What a press does to the focus is no leaving: Safari takes it from the field for any button
      const isPress = !e.relatedTarget && e.timeStamp - pressed < 1000;
      if (!isPress && document.hasFocus() && !within.contains(e.relatedTarget)) latest.current();
    };
    document.addEventListener('pointerdown', press, true);
    within.addEventListener('focusout', leave);
    return () => {
      document.removeEventListener('pointerdown', press, true);
      within.removeEventListener('focusout', leave);
    };
  }, [head, on]);
}

/** Another list comes up by light. ref: what it stands in;  view: what is on show, null for what has its own */
function useLight(ref, view) {
  const before = useRef(view);
  useLayoutEffect(() => {
    const was = before.current;
    before.current = view;
    if (was !== view && view !== null) ref.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
  }, [ref, view]);
}

/**
 * Where what had the keyboard is gone, it goes on: from a subject in the index to its word in the line, from the
 * search's field back to the word that opened it. Safari gives the keyboard to nothing that is clicked, and
 * then nothing is lost.
 */
function useFocusHome(head, opener, finding, key) {
  const had = useRef(null);
  const was = useRef({ finding, key });
  useEffect(() => {
    const keep = (e) => {
      had.current = e.target;
    };
    document.addEventListener('focusin', keep);
    return () => document.removeEventListener('focusin', keep);
  }, []);
  useEffect(() => {
    const before = was.current;
    was.current = { finding, key };
    if (before.finding === finding && before.key === key) return;
    // Once the line has found the chosen word its place
    const frame = requestAnimationFrame(() => {
      if (!had.current || (had.current.isConnected && !had.current.closest('[inert]'))) return;
      const go = (el) => el?.focus({ preventScroll: true });
      if (!before.finding) return go(head.current.querySelector('[aria-current]'));
      go(opener.current);
      // It was opened from the bar, which isn't there now
      if (document.activeElement !== opener.current) go(head.current.querySelector('[data-search]'));
    });
    return () => cancelAnimationFrame(frame);
  }, [head, opener, finding, key]);
}

/** Escape, wherever the keyboard is: Safari doesn't give it to a word that was clicked. */
function useEscape(on, act) {
  const latest = useRef(act);
  useEffect(() => {
    latest.current = act;
  });
  useEffect(() => {
    if (!on) return;
    const press = (e) => e.key === 'Escape' && !e.defaultPrevented && latest.current();
    document.addEventListener('keydown', press);
    return () => document.removeEventListener('keydown', press);
  }, [on]);
}
