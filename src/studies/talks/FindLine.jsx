import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useBarContext } from '#components/talks/TalksContext.js';
import { STACKED } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useEscape, useHydrated, useMediaQuery } from '#lib/hooks.js';
import { useNavGives } from '#nav/useNavGives.js';
import { isPlainClick } from '#lib/links.js';
import { afterTransitions, ms, prefersReducedMotion, token } from '#lib/motion.js';
import { Still } from '#sections/Talks/ListOrFound.jsx';
import { StayingBar } from '#sections/Talks/find/StayingBar.jsx';
import { SubjectSheet } from '#sections/Talks/find/SubjectSheet.jsx';
import { SearchLine } from './SearchLine.jsx';
import { WordLine } from './WordLine.jsx';
import { WrittenTitle } from './WrittenTitle.jsx';
import { byPlace, inPlaces } from '#sections/Talks/find/inPlaces.js';
import { PlaceLines } from '#sections/Talks/find/PlaceLines.jsx';
import { PlaceWords } from '#sections/Talks/find/PlaceWords.jsx';
import { SavedWord } from '#sections/Talks/find/QuietWays.jsx';
import { carryWord } from '#sections/Talks/find/rowTurns.js';
import { useEverySubject } from '#sections/Talks/find/useEverySubject.js';
import { useRoomOpens } from '#sections/Talks/find/useRoomOpens.js';
import { useRowTurns } from '#sections/Talks/find/useRowTurns.js';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import { useSeek } from '#sections/Talks/find/useSeek.js';
import { useAnsweringWords } from './useAnsweringWords.js';
import './find-line.css';

/**
 * The head of the talks as one small line of words over the films: "All, Meditation, Love, Anger …", the one
 * on show with the brush's line under it. What is chosen elsewhere takes the line's last place, so nothing
 * else ever changes here, and "All" is the way back. At its end "Every subject" turns the line
 * into the five places, and a place unfolds its lines under it (PlaceLines), for which the films move down; under them the
 * language, the length and the reader's own list. From the bar deep in the list it is the sheet.
 * The title says what is on show too: "Talks", and "on Love" written after it.
 * The search opens in the title's own row (SearchLine), and the line of words answers it: the subjects that are
 * meant come forward with their counts, so they are not said again among what is found (saysSubjects). The films
 * stay as they are until what is typed has its answer. As one reads on in what is found, the field alone stays
 * at hand under the header. From the bar deep in the list it opens there, and the page stays where it is.
 * large: what is looked for is written where the title stood, in its letters, and the brush's line comes for it
 *        from under the word on show, and goes back there
 * The words are `line` in content/site/talks.yaml.
 * What it is given: src/sections/Talks/find/README.md.
 */
export function FindLine({ words, subject, everything, saved, topics, index, among, ways, choose, count, search, tools, list, large }) {
  const hydrated = useHydrated();
  const stacked = useMediaQuery(STACKED);
  const head = useRef(null);
  const field = useRef(null);
  const sheet = useRef(null);
  const root = useRef(null);
  const under = useRef(null);
  const lines = useRef(null);
  const foot = useRef(null);
  const placeRow = useRef(null);
  const talks = useRef(null);
  const opener = useRef(null);
  const stroke = useRef(null);
  const line = useRef(null);
  const wordList = useRef(null);
  const every = useEverySubject(true);
  const { isOpen } = every;
  const finding = search.q !== null;
  const pin = usePinned(head, finding, search.finds);
  // With a bar that is the header's own line, it stands there too, on the header's paper; opened from the
  // bar it has the words under it, on the same paper
  const { inHeader } = useBarContext().Bar;
  useNavGives(inHeader && finding && pin.name ? 'logo middle end paper' : null);

  // One thing on show: the reader's own list, a subject, or several topics together (other heads choose so)
  const several = among && topics.filter((t) => among.includes(t.key));
  const one = (saved?.on && { key: 'saved', name: saved.name }) || subject || (several && { key: among.join(), name: several.map((t) => t.name).join(', ') });
  const all = useMemo(() => new Map(topics.flatMap((t) => [t, ...t.tags]).map((s) => [s.key, s])), [topics]);
  const { found, isNone } = useAnsweringWords(search, all);
  const offered = [{ ...everything, key: 'all', name: words.line.all }, ...words.line.words.map((key) => all.get(key)).filter(Boolean)];
  const set = ways.filter((way) => way.said);

  useGlidesUnder(line, talks);
  useFocusHome(head, opener, finding, one?.key);
  const isGoing = useFilmsTurn(talks, [one?.key, ...ways.map((way) => way.value)].join(), search.finds);
  // Another list by another way (Back, the sheet), or what is found: they have nothing to say there
  const { close } = every;
  useLayoutEffect(() => close(), [search.finds, one?.key, close]);
  useRowTurns(every, {
    rows: () => [wordList.current, placeRow.current],
    partsOf: (row) => [{ words: [...row.children].filter((el) => !el.hasAttribute('data-out')) }],
    chosen: one?.key,
    chosenIn: (row) => row.querySelector('[aria-current]'),
  });
  useRoomOpens({ lines: under, follows: talks, told: `${isOpen}${every.place}` });
  useRoomOpens({ lines, follows: foot, told: every.place });

  useEscape(finding && !isOpen, search.close);
  useLeftEmpty(head, finding && !search.q.trim(), search.close);

  const begin = () => {
    pin.look();
    search.open();
  };
  // Every subject folds away as the search begins
  const goSeek = useSeek({
    ...search,
    open: () => {
      close();
      begin();
    },
  }, field);
  const seek = (e) => {
    opener.current = e.currentTarget;
    goSeek();
  };
  // Over what is found deep in the page they would open out of sight: there it is the sheet
  const unfolds = !pin.name;
  // And as one writes, they fold away
  const type = (q) => {
    close();
    search.type(q);
  };
  const openSheet = (e) => sheet.current.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  /** A subject in the lines: it goes to its place among the words as they come back. */
  const closing = (subject) => ({
    ...subject,
    link: {
      ...subject.link,
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        carryWord(e.currentTarget.firstElementChild, () => wordList.current.querySelector('.is-on:not([data-out]) .word-line__name'), root.current);
        subject.link.onClick(e);
        close(e);
      },
    },
  });
  const places = byPlace(index, words.places).map(({ name, topics }) => ({ name, topics: topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) })) }));
  const everyWord = (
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
    <div className={cx('find-line', 'container', finding && 'is-finding', search.finds && 'has-found', inHeader && 'is-in-header', pin.name)} ref={root}>
      <div className="find-line__head" ref={head}>
        <div className="find-line__tools" data-part="find" data-part-in="line">{tools}</div>
        <SearchLine ref={field} {...{ words, choose }} search={{ ...search, type }} subject={one} finding={finding} large={large} stroke={stroke} onOpen={seek} className="find-line__row">
          <WrittenTitle title={words.heads.title} of={words.sentence.talksOn} name={one?.name} className="find-line__title t-title" tabIndex={-1} />
          {set.length > 0 && (
            // Another name before them: they come after it anew
            <p className="find-line__set t-body-s arrive" key={one?.key}>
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
          <div className="find-line__line" ref={line}>
            <WordLine
              words={offered}
              other={one && !offered.some(({ key }) => key === one.key) ? one : null}
              found={found}
              quiet={isNone}
              stroke={large ? stroke : undefined}
              isWriting={large && finding}
              away={isOpen}
              list={wordList}
              label={words.search.subjects}
              className="find-line__words"
            />
            {/* Until the script is there, and without it, the word leads to the list at the page's foot */}
            {hydrated ? (
              <button
                type="button"
                className="find-line__every t-body-s"
                {...(unfolds ? { 'aria-expanded': isOpen } : { 'aria-haspopup': 'dialog' })}
                onClick={unfolds ? every.toggle : openSheet}
              >
                {everyWord}
                <span className="find-line__every-word find-line__every-word--close">
                  <span className="find-line__close">{words.subjects.close}</span>
                  <PenIcon name="close" />
                </span>
              </button>
            ) : (
              <a className="find-line__every t-body-s" href={`${everything.link.href}#every-subject`}>{everyWord}</a>
            )}
            <PlaceWords places={places} open={every.place} show={every.show} away={!isOpen} label={words.search.subjects} ref={placeRow} className="find-line__places" />
          </div>
      </div>
      <div className="find-line__under" ref={under}>
        <PlaceLines places={places} open={every.place} ref={lines} />
        <div className="find-line__foot" ref={foot} data-away={!isOpen || undefined} inert={!isOpen}>
          <Ways ways={ways} choose={choose} plain />
          <SavedWord saved={saved && closing(saved)} />
        </div>
      </div>
      <div className="find-line__talks" ref={talks}>
        <Still on={isGoing}>{list()}</Still>
      </div>
      <StayingBar
        upwards
        instead={pin.name === 'is-leaving'}
        away={inHeader && finding}
        head={isOpen ? under : head}
        now={one?.name ?? words.heads.allTalks}
        every={words.subjects.every}
        search={words.search.open}
        onChange={openSheet}
        onNear={search.wake}
        onSearch={seek}
      />
      {hydrated && createPortal(<SubjectSheet wide rows={!stacked} controllerRef={sheet} topics={stacked ? index : inPlaces(index, words.places.map(({ subjects }) => subjects))} {...{ words, everything, saved, ways, choose, count }} />, document.body)}
    </div>
  );
}
FindLine.wide = true;
FindLine.keepsList = true;
FindLine.saysCount = true;
FindLine.saysSubjects = true;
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

/** As the line takes a second row for what is found, or gives it back, what stands under it glides. */
function useGlidesUnder(line, below) {
  useEffect(() => {
    let was = line.current.offsetHeight;
    const watch = new ResizeObserver(() => {
      const by = was - line.current.offsetHeight;
      was -= by;
      if (by && !prefersReducedMotion()) below.current.animate({ translate: [`0 ${by}px`, '0 0'] }, { duration: ms('--dur-draw'), easing: token('--ease-calm'), composite: 'add' });
    });
    watch.observe(line.current);
    return () => watch.disconnect();
  }, [line, below]);
}

/** So faint, the films before are taken for the others: these come by light themselves. */
const FAINT = 0.1;

/**
 * Another list is one movement with the brush's line and the title: the films go by light as those set out, and
 * the others are there as they arrive. Pressed on the way, it is the last one that comes.
 * films: a ref to what they stand in;  view: what is to be on show
 * finds: what a search finds is in sight: that and the list turn into each other by themselves (ListOrFound)
 * Returns whether the films before are still going: they are to stay as they are.
 */
function useFilmsTurn(films, view, finds) {
  const [shown, setShown] = useState({ view, finds });
  const isGoing = shown.view !== view && !finds && !shown.finds;
  if (!isGoing && (shown.view !== view || shown.finds !== finds)) setShown({ view, finds });
  const last = useRef(view);
  const light = useRef(null);
  useLayoutEffect(() => {
    last.current = view;
  });
  useLayoutEffect(() => {
    if (!isGoing && !light.current) return;
    const el = films.current;
    const seen = Number(getComputedStyle(el).opacity);
    light.current?.cancel();
    const easing = token('--ease-tone');
    if (!isGoing) {
      light.current = el.animate([{ opacity: seen, offset: 0 }], { duration: ms('--dur-draw'), easing });
      return;
    }
    light.current = el.animate({ opacity: [seen, FAINT] }, { duration: ms('--dur-quick') * 0.7, easing, fill: 'forwards' });
    light.current.finished.then(() => setShown({ view: last.current, finds: false }), () => {});
  }, [films, isGoing]);
  return isGoing;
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
