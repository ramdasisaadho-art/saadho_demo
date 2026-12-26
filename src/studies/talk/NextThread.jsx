import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { FullTalk } from '#components/talks/next/FullTalk.jsx';
import { placeIn, useKept } from '#components/talks/kept.js';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { cx } from '#lib/cx.js';
import { useArrival, useHydrated } from '#lib/hooks.js';
import { afterTransitions } from '#lib/motion.js';
import { langOf, metaOf, say } from '#lib/talks/tell.js';
import { useLight } from './useLight.js';
import { usePull } from './usePull.js';
import './next-thread.css';

/** Pictures are fetched this many beads ahead of the hand. */
const AHEAD = 2;

/** Why a talk comes next, where that is more than the subject the whole thread is of: he goes on in it, or it was chosen. */
const reasonFor = (next, id) => {
  const one = next.find(({ talk, kind }) => talk.id === id && kind !== 'also');
  return one && { ...one, says: one.kind === 'related' ? null : one.reason };
};

/** The bead one meets first: the one with a reason, else the talk after this one, or for the newest the one before it. */
const firstOf = (talks, own, next) => {
  const reasoned = talks.findIndex(({ id }) => reasonFor(next, id));
  if (reasoned >= 0) return reasoned;
  return own + 1 < talks.length ? own + 1 : own - 1;
};

/**
 * What comes after a talk: its subject as a mala through the years, each talk a bead, this one the lit one. The thread
 * is pulled, and beads pass under the picture one by one; the picture is the film of the bead in the middle. The talk
 * before it and the one after it stand at its sides, and lead there.
 * Given what components/talks/next/README.md says, and
 * threads: as lib/talks/threadsOf.js gives them
 * look:    held (the thread hangs, and beads pass) | across (the same, over the foot of the picture) | level (the whole
 *          thread stands, and the light goes along it)
 */
export function NextThread({ talk, tags, threads, next, fullTalk, words, base, look = 'held' }) {
  const [key, choose] = useState(threads[0].key);
  // The thread one sees. Another is strung once the beads of this are let go
  const [name, string] = useState(key);
  const root = useRef(null);
  const stage = useRef(null);
  const beads = useRef(null);
  const arrival = useArrival(root, 0.2);
  const isHydrated = useHydrated();
  const { talks } = threads.find((one) => one.key === name);
  const last = talks.length - 1;
  const own = talks.findIndex(({ id }) => id === talk.id);
  const start = firstOf(talks, own, next);
  const { hold, bring, isLate, there } = useLight(talks[start].id);
  const draw = useMemo(() => Object.assign(
    ({ pos, from, to, part, dt }) => {
      stage.current.style.setProperty('--pos', pos.toFixed(4));
      bring(talks[from].id, talks[to].id, part, dt);
    },
    { isLate },
  ), [bring, isLate, talks]);
  const { at, go } = usePull({ name, stage, string: beads, count: talks.length, start, whole: look === 'level', draw });
  const one = talks[at];
  const { own: thisTalk, before: talkBefore, after: talkAfter, name: slider } = words.thread;
  const isOwn = at === own;
  const meta = isOwn ? thisTalk : [one.subtitle, reasonFor(next, one.id)?.says, metaOf(one, words.list)].filter(Boolean).join(' · ');
  const href = isOwn ? '#main' : `${base}/${one.id}`;

  const isLetGo = key !== name;
  useEffect(() => {
    if (!isLetGo) return;
    let isOver = false;
    afterTransitions(beads.current).then(() => !isOver && string(key));
    return () => (isOver = true);
  }, [isLetGo, key]);
  // The light goes to the bead a new thread begins with
  useLayoutEffect(() => go(start), [name]); // eslint-disable-line react-hooks/exhaustive-deps

  const keys = {
    ArrowRight: () => at + 1,
    ArrowUp: () => at + 1,
    ArrowLeft: () => at - 1,
    ArrowDown: () => at - 1,
    PageUp: () => talks.findIndex((other) => yearOf(other) > yearOf(one)),
    PageDown: () => talks.findIndex((other) => yearOf(other) === yearOf(talks[Math.max(talks.findIndex((o) => yearOf(o) === yearOf(one)) - 1, 0)])),
    Home: () => 0,
    End: () => last,
  };
  const press = (e) => {
    if (e.key === 'Enter') return stage.current.querySelector('a').click();
    if (!keys[e.key]) return;
    e.preventDefault();
    const to = keys[e.key]();
    go(to < 0 && e.key === 'PageUp' ? last : to);
  };

  // The longest titles hold the room open, so what is under them never moves
  const longest = useMemo(() => [...talks].sort((a, b) => b.title.length - a.title.length).slice(0, 2), [talks]);
  // Those near by, and those that still show, of another thread too
  const films = useMemo(() => new Map(threads.flatMap((thread) => thread.talks).map((film) => [film.id, film])), [threads]);
  const near = talks.slice(Math.max(at - AHEAD, 0), at + AHEAD + 1).map(({ id }) => id);
  const pictures = [...new Set([...there, ...near])].map((id) => films.get(id));
  const nameOf = (tag) => tags.find((other) => other.key === tag).name;
  const beside = (i, label, side) => {
    const other = talks[i];
    return (
      <button type="button" className={`next-thread__beside next-thread__beside--${side} t-meta`} aria-disabled={!other || undefined} onClick={() => other && go(i)}>
        {other && (
          <>
            <ArrowIcon />
            <span className="visually-hidden">{label}: </span>
            <span key={other.id} className="next-thread__other arrive" lang={i === own ? undefined : langOf(other.title)}>{i === own ? thisTalk : [other.title, other.subtitle].filter(Boolean).join(' · ')}</span>
          </>
        )}
      </button>
    );
  };

  return (
    <section
      ref={root}
      className={cx('next-thread', `next-thread--${look}`, isHydrated && !arrival.arrived && 'is-waiting', isLetGo && 'is-let-go')}
      data-arrived={arrival.still ? 'still' : undefined}
      aria-labelledby="next"
      data-next
    >
      <h2 className="next-thread__name t-label" id="next">{words.talk.next}</h2>
      <div className="next-thread__subjects t-heading">
        {threads.length > 1 ? threads.map((thread) => (
          <button key={thread.key} type="button" className="next-thread__subject" aria-pressed={thread.key === key} onClick={() => choose(thread.key)}>
            <span className="next-thread__word">{nameOf(thread.key)}<BrushLine /></span>
          </button>
        )) : <p className="next-thread__subject">{nameOf(key)}</p>}
      </div>
      <div ref={stage} className="next-thread__stage" style={{ '--pos': start, '--own': own, '--last': last }}>
        <a className="next-thread__film" href={href} tabIndex={-1} aria-hidden="true" data-becomes-film>
          {pictures.map((film) => <Picture key={film.id} film={film} hold={hold} />)}
        </a>
        <div
          ref={beads}
          className="next-thread__string"
          role="slider"
          tabIndex={0}
          aria-label={say(slider, { subject: nameOf(name) })}
          aria-valuemin={1}
          aria-valuemax={talks.length}
          aria-valuenow={at + 1}
          aria-valuetext={`${isOwn ? `${thisTalk}: ` : ''}${one.title}${isOwn ? '' : `, ${meta}`}`}
          onKeyDown={press}
        >
          <span className="next-thread__whole"><Line /></span>
          <span className="next-thread__way"><Line /></span>
          <Beads key={name} {...{ talks, own, at }} />
        </div>
      </div>
      <div className="next-thread__told">
        {beside(at - 1, talkBefore, 'before')}
        <div className="next-thread__one">
          <div key={one.id} className="next-thread__words arrive">
            <h3 className="t-heading">
              <a className="next-thread__title" href={href} lang={langOf(one.title)}>{one.title}</a>
            </h3>
            <p className="next-thread__meta t-meta">{meta}</p>
          </div>
          {longest.map((film) => (
            <div key={film.id} className="next-thread__room" aria-hidden="true">
              <p className="t-heading" lang={langOf(film.title)}>{film.title}</p>
              <p className="next-thread__meta t-meta">&nbsp;</p>
            </div>
          ))}
        </div>
        {beside(at + 1, talkAfter, 'after')}
      </div>
      <FullTalk className="next-thread__full" fullTalk={fullTalk} words={words} />
      {/* Without script nothing can be pulled: then all of them stand here, and lead there */}
      <ul className="next-thread__all">
        {talks.map((film) => film.id !== talk.id && <li key={film.id}><a href={`${base}/${film.id}`} lang={langOf(film.title)}>{film.title}</a></li>)}
      </ul>
    </section>
  );
}

const yearOf = ({ published }) => published.slice(0, 4);

/** The beads of one thread, each with its talk's year where that is the first of it. They come one after another,
    from this talk outwards. at: the one in the middle */
function Beads({ talks, own, at }) {
  const kept = useKept();
  const [isStrung, setStrung] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setStrung(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <span className={cx('next-thread__beads', isStrung && 'is-strung')}>
      {talks.map((film, i) => {
        const { done } = placeIn(kept, film);
        return (
          <span key={film.id} className={cx('next-thread__bead', i === own && 'is-own', i === at && 'is-at')} data-bead style={{ '--i': i, '--from-own': Math.abs(i - own) }}>
            <span className="next-thread__seed">
              <Ornament name="bead" />
              {done > 0 && i !== own && <span className="next-thread__done" style={{ '--done': `${done}%` }}><Ornament name="bead" /></span>}
            </span>
            {talks.slice(0, i).every((other) => yearOf(other) < yearOf(film)) && <span className="next-thread__year t-meta">{yearOf(film)}</span>}
          </span>
        );
      })}
    </span>
  );
}

/** One film's picture among those that lie over one another. */
function Picture({ film, hold }) {
  const ref = useMemo(() => hold(film.id), [hold, film.id]);
  const { done } = placeIn(useKept(), film);
  return (
    <span ref={ref} className="next-thread__light">
      <TalkStill talk={film} done={done} />
    </span>
  );
}

/** The thread, as hands hold it at both ends: a stroke of the brush along a hanging line (a parabola, the beads' own in
    next-thread.css), a little thicker and thinner on its way. */
const STEPS = 48;
const edge = (side) => Array.from({ length: STEPS + 1 }, (_, i) => {
  const u = (i / STEPS) * 2 - 1;
  const half = 2 + 0.5 * Math.sin(u * 5 + 1) + 0.3 * Math.sin(u * 13);
  return `${((u + 1) * 500).toFixed(1)} ${(100 * (1 - u * u) + side * half).toFixed(1)}`;
});
const STROKE = `M${[...edge(-1), ...edge(1).reverse()].join('L')}Z`;

const Line = () => (
  <svg className="next-thread__line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d={STROKE} />
  </svg>
);
