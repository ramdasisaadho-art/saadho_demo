import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { hasFinds } from './Told.jsx';
import { ToldInPlace } from './ToldInPlace.jsx';
import { findsOf } from './findsOf.js';
import { travel } from './glide.js';
import { useFoundFilm } from './useFoundFilm.js';
import './room.css';

const isInSight = (box) => box && box.bottom > 0 && box.top < window.innerHeight;

/**
 * The room: the lights are down, a film stands in it with all that was found beside it, and the other films found
 * wait in a row at its foot. The film comes from its card and goes back to it. Turned on the way, by Esc, by the cross
 * or by a press on the dark, it goes on from where it is.
 * first:   { id, plays }, the film it opens with
 * stillOf(id): the element of the page a film comes from
 * closed:  () => void, once it is gone
 */
export function Room({ answer: { list, asked, total }, talk, first, stillOf, closed }) {
  const { words } = useTalksContext();
  const { opened, moment } = words.found;
  const dialog = useRef(null);
  const row = useRef(null);
  const [{ id, plays, from, before }, show] = useState(first);
  const at = list.findIndex((hit) => hit.id === id);
  const motions = useRef([]);
  const isLeaving = useRef(false);

  // It opens: the film from its card, the rest by light
  useLayoutEffect(() => {
    const room = dialog.current;
    const card = stillOf(first.id);
    const box = card.getBoundingClientRect();
    room.showModal();
    card.classList.add('is-away');
    const light = { duration: ms('--dur-fold'), easing: token('--ease-tone'), fill: 'both' };
    motions.current = [room.querySelector('.room__dark').animate({ opacity: [0, 1] }, light)];
    // Its words wait until those of the page are out of sight, so that they never lie over each other
    for (const el of room.querySelectorAll('[data-comes]')) motions.current.push(el.animate({ opacity: [0, 1] }, { ...light, delay: ms('--dur-draw') }));
    const film = room.querySelector('.room__film');
    if (!prefersReducedMotion()) motions.current.push(travel(film, box, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') }));
    else motions.current.push(film.animate({ opacity: [0, 1] }, light));
    return () => {
      card.classList.remove('is-away');
      motions.current.forEach((one) => one.cancel());
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The card whose film is forward is empty, whichever it is by now
  useLayoutEffect(() => {
    const card = stillOf(id);
    card?.classList.add('is-away');
    row.current.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    return () => card?.classList.remove('is-away');
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const leave = useCallback(() => {
    const room = dialog.current;
    if (isLeaving.current) {
      // Pressed again on the way out: it comes back
      isLeaving.current = false;
      motions.current.forEach((one) => one.reverse());
      return;
    }
    isLeaving.current = true;
    const film = room.querySelector('.room__film');
    const box = stillOf(id)?.getBoundingClientRect();
    const light = { duration: ms('--dur-fold'), easing: token('--ease-tone'), fill: 'both' };
    const away = [...room.querySelectorAll('.room__dark, [data-comes]')].map((el) => ({ el, light: getComputedStyle(el).opacity }));
    const stands = getComputedStyle(film).transform;
    motions.current.forEach((one) => one.cancel());
    motions.current = away.map(({ el, light: now }) => {
      const isDark = el.matches('.room__dark');
      return el.animate({ opacity: [now, 0] }, { ...light, duration: isDark ? light.duration : ms('--dur-quick') });
    });
    if (isInSight(box) && !prefersReducedMotion()) {
      const to = film.getBoundingClientRect();
      const back = `translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${box.width / to.width})`;
      motions.current.push(film.animate({ transform: [stands, back], transformOrigin: ['0 0', '0 0'] }, { duration: ms('--dur-fold'), easing: token('--ease-unfold'), fill: 'both' }));
    } else {
      motions.current.push(film.animate({ opacity: [1, 0] }, light));
    }
    Promise.all(motions.current.map((one) => one.finished)).then(
      () => {
        if (!isLeaving.current) return;
        const card = stillOf(id);
        room.close();
        closed();
        card?.closest('article').querySelector('.room-card__more').focus({ preventScroll: true });
      },
      () => {},
    );
  }, [id, stillOf, closed]);

  const go = (n, box) => list[n] && show({ id: list[n].id, from: box, before: talk(id) });
  const stillAt = (n) => row.current.children[n]?.getBoundingClientRect();

  return (
    <dialog
      className="room"
      ref={dialog}
      aria-label={talk(id).title}
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
      onKeyDown={(e) => {
        const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (by) go(at + by, stillAt(at + by));
      }}
    >
      <div className="room__dark" onClick={leave} />
      <header className="room__head t-meta" data-comes>
        <p>
          “{asked}” <span className="room__at">{say(moment.which, { n: at + 1, all: total })}</span>
        </p>
        {list.length > 1 && (
          <>
            <button type="button" className="room__step" aria-disabled={!at || undefined} aria-label={opened.before} onClick={() => go(at - 1, stillAt(at - 1))}>
              <PenIcon name="down" />
            </button>
            <button type="button" className="room__step room__step--next" aria-disabled={at === list.length - 1 || undefined} aria-label={opened.next} onClick={() => go(at + 1, stillAt(at + 1))}>
              <PenIcon name="down" />
            </button>
          </>
        )}
        <button type="button" className="room__close" aria-label={words.subjects.close} onClick={leave}>
          <PenIcon name="close" />
        </button>
      </header>
      <InRoom key={id} hit={list[at]} talk={talk(id)} asked={asked} plays={plays} from={from} before={before} />
      <div className="room__row" ref={row} data-comes hidden={list.length === 1}>
        {list.map((hit, n) => (
          <button
            key={hit.id}
            type="button"
            className={cx('room__still', n === at && 'is-on')}
            aria-current={n === at || undefined}
            aria-label={talk(hit.id).title}
            onClick={(e) => n !== at && go(n, e.currentTarget.getBoundingClientRect())}
          >
            <TalkStill talk={talk(hit.id)} />
          </button>
        ))}
      </div>
    </dialog>
  );
}

/** One film in it, with its finds. from: where in the window it comes from, if not from its card;  before: the talk whose
    picture stays until this one has come over it */
function InRoom({ hit, talk, asked, plays, from, before }) {
  const finds = findsOf(hit, asked);
  const { film, ...told } = useFoundFilm(talk, finds, true);
  const isApart = useMediaQuery('(min-width: 700px)') && hasFinds(finds);
  const place = useRef(null);
  // In the press itself, as Safari asks of a film with sound
  useLayoutEffect(() => {
    if (plays) film.film.play(film.from);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!from || prefersReducedMotion()) return undefined;
    const way = travel(place.current, from, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
    return () => way.cancel();
  }, [from]);
  return (
    <>
      {before && <TalkStill talk={before} className="room__before" />}
      <div className="room__film" ref={place}>
        <Film {...film} soon />
      </div>
      <div className="room__words arrive" data-comes>
        <FoundTitle talk={talk} marks={finds.title} role="t-heading" />
        <FoundMeta talk={talk} />
        {isApart && <ToldInPlace className="room__about" talk={talk} finds={finds} only="about" />}
      </div>
      <div className="room__told arrive" data-comes>
        <ToldInPlace className="room__place" talk={talk} finds={finds} only={isApart ? 'found' : undefined} {...told} />
      </div>
    </>
  );
}
