import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { bring, isInSight, lineIn } from '#components/talks/read/readingRoom.js';
import { useInSight } from '#components/talks/read/useInSight.js';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion, ms, token } from '#lib/motion.js';
import { BeadPassage } from './BeadPassage.jsx';
import { BeadsHead } from './BeadsHead.jsx';
import { Glide } from './Glide.jsx';
import { passageAt, passageOf, passagesOf } from './passages.js';
import { useStill } from './useStill.js';
import { useThread } from './useThread.js';
import { lineOf, wordIn } from './wordIn.js';
import './read-beads.css';

const NOTHING = {};

/**
 * The whole talk at a glance: a mala of its passages, each closed to one of its own sentences. The one being
 * said opens by itself and folds as the next is said; one the reader opened stays open. The thread fills as he
 * speaks. Finding a word, each passage shows the sentence it stands in.
 * What it is given: src/components/talks/read/README.md
 */
export function ReadBeads({ words, text, film, find, asked, share, page }) {
  const id = useId();
  const { lines, wake } = text;
  useLayoutEffect(() => void wake(), [wake]);
  const passages = useMemo(() => lines && passagesOf(lines), [lines]);

  const head = useRef(null);
  const list = useRef(null);
  // Where the next change of the mala is to leave the reader (Glide); the passage they pressed to play
  const aim = useRef({});
  const pressed = useRef(-1);

  // Passages are kept by a second in them, which the other language's have too
  const [kept, setKept] = useState([]);
  const [saidAt, setSaidAt] = useState(null);
  const [isShut, setShut] = useState(false);
  // Finding: the reader has gone to a place where the word is said, and has not only looked over them all
  const [isThere, setThere] = useState(Boolean(asked));
  const [beside, setBeside] = useState([]);

  const now = passages ? passageOf(passages, film.now) : -1;
  const isFinding = find.isOpen && find.query.trim() !== '';
  const found = useMemo(() => (passages && isFinding && find.count > 0 ? wordIn(passages, lines, find.marks) : null), [passages, lines, isFinding, find.count, find.marks]);
  const isAt = isFinding && isThere;
  const looked = isAt ? find.looked : undefined;

  const auto = passages && saidAt !== null && !isShut ? passageAt(passages, saidAt) : -1;
  const open = passages ? new Set([...(found || isAt ? beside : kept).map((second) => passageAt(passages, second)), isAt ? passageOf(passages, looked?.line ?? film.now) : found ? -1 : auto]) : new Set();
  open.delete(-1);
  const opens = [...open].sort((a, b) => a - b).join();
  const view = useMemo(() => passages && { passages, found, opens: opens ? opens.split(',').map(Number) : [] }, [passages, found, opens]);
  const isAll = passages !== null && open.size === passages.length;

  const { isAway, back, hold } = useInSight(list, { text, film: { ...film, isOn: film.isOn && !isFinding && open.has(now) }, find: NOTHING }, { begins: Boolean(asked) });

  // The next one is said. It waits while the page is moved by hand, and a passage somebody reads elsewhere in stays
  const whenStill = useStill();
  // The line that was being said: whoever has it in sight goes along, also where the film is moved by its own bar
  const said = useRef(-1);
  useEffect(() => {
    if (!film.isOn || now < 0 || (saidAt !== null && passageAt(passages, saidAt) === now)) return;
    return whenStill(() => {
      const before = lineIn(list.current, said.current);
      const isWith = before?.offsetParent && isInSight(before);
      if (pressed.current === now) aim.current = { passage: now, line: film.now };
      else if (isWith) aim.current = { line: film.now };
      else if (open.has(now - 1) && isInSight(list.current.children[now - 1])) setKept((all) => [...all, passages[now - 1].at]);
      pressed.current = -1;
      // Glide goes there; the two would add up
      hold();
      setSaidAt(passages[now].at);
      setShut(false);
    });
  }, [film.isOn, passages, now, saidAt, whenStill, hold]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (saidAt !== null && passageAt(passages, saidAt) === now) said.current = film.now;
  }, [passages, now, film.now, saidAt]);

  // Folded, what is being said is nowhere to be seen
  const isElsewhere = isAway || (film.isPlaying && !isFinding && now >= 0 && !open.has(now) && isShut);

  // To the next place where the word is said: with the passage as it opens (Glide), or in the one that is open
  const went = useRef(null);
  useEffect(() => {
    if (!looked || !find.isOwn || went.current === looked) return;
    went.current = looked;
    const { gone } = aim.current;
    aim.current = {};
    const line = lineIn(list.current, looked.line);
    if (gone !== looked.line && line && !isInSight(line, 0.8)) bring(line);
  }, [looked, find.isOwn]);

  const goTo = (nth, passage = found.findIndex((one) => one && nth < one.first + one.count)) => {
    aim.current = { passage: open.has(passage) ? undefined : passage, line: lineOf(find.marks, nth) };
    setThere(true);
    find.step(nth - find.at);
  };

  const finding = {
    ...find,
    type(query) {
      setThere(false);
      setBeside([]);
      find.type(query);
    },
    // The first press goes to the one that is counted
    step(by) {
      if (!found) return;
      goTo(isThere ? (find.at + by + find.count) % find.count : find.at);
    },
    close() {
      if (looked) setKept((all) => [...all, lines[looked.line][0]]);
      else aim.current = { back: true };
      hold();
      setThere(false);
      setBeside([]);
      find.close();
    },
  };

  const turn = (i) => {
    aim.current = { passage: i };
    const without = (all) => all.filter((second) => passageAt(passages, second) !== i);
    if (found || isAt) {
      if (looked && passageOf(passages, looked.line) === i) setThere(false);
      else if (open.has(i)) setBeside(without);
      else if (found?.[i]) goTo(found[i].first, i);
      else setBeside((all) => [...all, passages[i].at]);
    } else if (open.has(i)) {
      setKept(without);
      if (i === auto) setShut(true);
    } else {
      setKept((all) => [...all, passages[i].at]);
    }
  };
  const play = useCallback(
    (at) => {
      pressed.current = passageAt(passages, at);
      film.play(at);
    },
    [passages, film.play], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // The same function to every passage, so only those that change are drawn again
  const latest = useRef(turn);
  useEffect(() => {
    latest.current = turn;
  });
  const onTurn = useCallback((i) => latest.current(i), []);

  useThread(list, passages?.[now], now, film);
  useFilmComes(page.film, film.isOn);

  return (
    <section
      className={cx('read-beads', (film.isOn || asked) && 'is-by', find.isOpen && 'is-finding', film.isPlaying && !isElsewhere && !isFinding && 'is-along')}
      aria-labelledby={`${id}-title`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !find.isOpen || e.defaultPrevented) return;
        e.preventDefault();
        finding.close();
      }}
    >
      <BeadsHead titleId={`${id}-title`} words={words} text={text} find={finding} ref={head} />
      {passages ? (
        <Glide view={view} list={list} head={head} film={page.film} aim={aim}>
          <ol className="read-beads__mala arrive" key={text.language} lang={text.language} ref={list}>
            {passages.map((passage, i) => (
              <BeadPassage
                key={passage.at}
                i={i}
                id={`${id}-${i}`}
                passage={passage}
                lines={lines}
                isOpen={open.has(i)}
                isNow={film.isOn && i === now}
                isGone={i < now}
                found={found ? found[i] : undefined}
                now={film.isOn && i === now ? film.now : undefined}
                marks={isFinding ? find.marks : undefined}
                looked={looked && passageOf(passages, looked.line) === i ? looked : undefined}
                onTurn={onTurn}
                play={play}
                share={share}
                words={words}
              />
            ))}
          </ol>
        </Glide>
      ) : (
        <div className="read-beads__built">{text.built}</div>
      )}
      <div className="read-beads__foot">
        <Ornament name="rudraksha-tassel" className="read-beads__tassel" />
        {text.isRaw && <p className="read-beads__raw t-meta">{words.raw}</p>}
        <button
          type="button"
          className="read-beads__all t-meta"
          disabled={!passages || isFinding}
          onClick={() => {
            if (isAll) aim.current = { foot: true };
            setKept(isAll ? [] : passages.map(({ at }) => at));
            if (!isAll) setShut(false);
          }}
        >
          {isAll ? words.closeAll : words.openAll}
        </button>
      </div>
      {isElsewhere && (
        <button
          type="button"
          className="read-beads__back t-body-s arrive"
          onClick={() => {
            if (open.has(now)) return back();
            aim.current = { line: film.now };
            hold();
            setShut(false);
          }}
        >
          <Ornament name="flame" />
          {words.toNow}
        </button>
      )}
    </section>
  );
}

/** The class it puts on the page, for how the page is laid out around it (read-beads.css). */
ReadBeads.root = 'read-beads-page';

/** Where the film comes back to the top of the screen to stay, from further up the page, it comes softly. */
function useFilmComes(place, isOn) {
  const was = useRef(isOn);
  const from = useRef(0);
  useLayoutEffect(() => {
    if (isOn && !was.current && from.current < 0 && !prefersReducedMotion()) {
      place.current.animate({ transform: ['translateY(-24px)', 'none'], opacity: [0, 1] }, { duration: ms('--dur-unfold'), easing: token('--ease-settle') });
    }
    was.current = isOn;
  }, [place, isOn]);
  // Whether it was out of sight just before
  useEffect(() => {
    if (isOn) return;
    const seen = new IntersectionObserver(([e]) => (from.current = e.isIntersecting ? 0 : e.boundingClientRect.top));
    seen.observe(place.current);
    return () => seen.disconnect();
  }, [place, isOn]);
}
