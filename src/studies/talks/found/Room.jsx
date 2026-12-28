import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { ONE_COLUMN } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { hasFinds } from './Told.jsx';
import { ToldInPlace } from './ToldInPlace.jsx';
import { travel } from './travel.js';
import { useFinds } from '#sections/Talks/found/useFinds.js';
import { useFoundFilm } from './useFoundFilm.js';
import './room.css';

const isInSight = (box) => box?.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
const lightOf = () => ({ duration: ms('--dur-fold'), easing: token('--ease-tone'), fill: 'both' });
const wayIn = () => ({ duration: ms('--dur-unfold'), easing: token('--ease-unfold') });

/**
 * The room: the lights are down, a film stands in it with all that was found beside it, and the other films found
 * wait in a row at its foot. The film comes from its card and goes back to it. Turned on the way, by Esc, by the cross
 * or by a press on the dark, it goes on from where it is. The arrows go from film to film.
 * first:      { id, plays }, the film it opens with, and whether it plays at once
 * stillOf(id): the element of the page a film comes from, if it is there
 * shows(id):  another film is forward
 * more():     brings more of them, for one who comes near their end (may be left out)
 * closed({ byKeys }): it is gone; without a word of how, because the page under it is another
 */
export function Room({ answer: { list, asked, total }, talk, first, stillOf, shows, more, closed }) {
  const { words } = useTalksContext();
  const { opened, moment } = words.found;
  const dialog = useRef(null);
  const row = useRef(null);
  // from: where in the window its film comes from, if not from its card;  before: the one whose picture it comes over
  const [{ id, plays, from, before }, show] = useState({ id: first.id, plays: first.plays });
  const at = list.findIndex((hit) => hit.id === id);
  const motions = useRef([]);
  const isLeaving = useRef(false);

  // It opens: the film from its card, the rest by light
  useLayoutEffect(() => {
    const room = dialog.current;
    const box = stillOf(id).getBoundingClientRect();
    room.showModal();
    // The focus begins on the room itself, so there is no ring round its first button after a press
    room.focus({ preventScroll: true });
    const film = room.querySelector('.room__film');
    motions.current = [
      room.querySelector('.room__dark').animate({ opacity: [0, 1] }, lightOf()),
      // Its words wait until those of the page are out of sight, so that they never lie over each other
      ...[...room.querySelectorAll('[data-comes]')].map((el) => el.animate({ opacity: [0, 1] }, { ...lightOf(), delay: ms('--dur-draw') })),
      prefersReducedMotion() ? film.animate({ opacity: [0, 1] }, lightOf()) : travel(film, box, wayIn()),
    ];
    return () => motions.current.forEach((one) => one.cancel());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The page's address changes under it, by Back or by a subject that is pressed here: then the room goes with it
  const goes = useEffectEvent(closed);
  useEffect(() => {
    const go = () => goes();
    window.addEventListener('popstate', go);
    return () => window.removeEventListener('popstate', go);
  }, []);

  useLayoutEffect(() => {
    row.current.children[at]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    if (at >= list.length - 2 && list.length < total) more?.();
    // The film that had the focus may have gone
    if (!dialog.current.contains(document.activeElement)) dialog.current.focus({ preventScroll: true });
  }, [at, list.length, total]); // eslint-disable-line react-hooks/exhaustive-deps

  function leave(byKeys) {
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
    const seen = [...room.querySelectorAll('.room__dark, [data-comes]')].map((el) => ({ el, light: getComputedStyle(el).opacity }));
    const stands = getComputedStyle(film).transform;
    motions.current.forEach((one) => one.cancel());
    motions.current = seen.map(({ el, light }) =>
      el.animate({ opacity: [light, 0] }, { ...lightOf(), ...(!el.matches('.room__dark') && { duration: ms('--dur-quick') }) }),
    );
    if (isInSight(box) && !prefersReducedMotion()) {
      const to = film.getBoundingClientRect();
      const back = `translate(${box.left - to.left}px, ${box.top - to.top}px) scale(${box.width / to.width})`;
      motions.current.push(film.animate({ transform: [stands, back], transformOrigin: ['0 0', '0 0'] }, { ...wayIn(), duration: ms('--dur-fold'), fill: 'both' }));
    } else {
      motions.current.push(film.animate({ opacity: [1, 0] }, lightOf()));
    }
    Promise.all(motions.current.map((one) => one.finished)).then(
      () => isLeaving.current && closed({ byKeys }),
      () => {},
    );
  }

  function go(n) {
    if (!list[n] || n === at) return;
    show({ id: list[n].id, from: row.current.children[n].getBoundingClientRect(), before: talk(id) });
    shows(list[n].id);
  }

  return (
    <dialog
      className="room found-ink--gold"
      ref={dialog}
      aria-label={talk(id).title}
      tabIndex={-1}
      onCancel={(e) => {
        e.preventDefault();
        leave(true);
      }}
      onKeyDown={(e) => go(at + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0))}
      onClick={(e) => e.defaultPrevented && e.target.closest('a') && closed()}
    >
      <div className="room__dark" onClick={() => leave(false)} />
      <header className="room__head t-meta" data-comes>
        <p>
          “{asked}” <span className="room__at">{say(moment.which, { n: at + 1, all: total })}</span>
        </p>
        {list.length > 1 && (
          <>
            <button type="button" className="room__step" aria-disabled={!at || undefined} aria-label={opened.before} onClick={() => go(at - 1)}>
              <PenIcon name="down" />
            </button>
            <button type="button" className="room__step room__step--next" aria-disabled={at === list.length - 1 || undefined} aria-label={opened.next} onClick={() => go(at + 1)}>
              <PenIcon name="down" />
            </button>
          </>
        )}
        <button type="button" className="room__close" aria-label={words.subjects.close} onClick={(e) => leave(!e.detail)}>
          <PenIcon name="close" />
        </button>
      </header>
      <InRoom key={id} hit={list[at]} talk={talk(id)} asked={asked} plays={plays} from={from} before={before} />
      <div className="room__row no-bar" ref={row} data-comes hidden={list.length === 1}>
        {list.map((hit, n) => (
          <button key={hit.id} type="button" className={cx('room__still', n === at && 'is-on')} aria-current={n === at || undefined} aria-label={talk(hit.id).title} onClick={() => go(n)}>
            <TalkStill talk={talk(hit.id)} />
          </button>
        ))}
      </div>
    </dialog>
  );
}

/** One film in it, with its finds. */
function InRoom({ hit, talk, asked, plays, from, before }) {
  const finds = useFinds(hit, talk, asked);
  const { film, ...found } = useFoundFilm(talk, finds, { isRead: true });
  const isApart = !useMediaQuery(ONE_COLUMN) && hasFinds(finds);
  const place = useRef(null);
  // In the press itself, as Safari asks of a film with sound
  useLayoutEffect(() => {
    if (plays) film.film.play(film.from);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!from || prefersReducedMotion()) return undefined;
    const way = travel(place.current, from, wayIn());
    return () => way.cancel();
  }, [from]);
  return (
    <>
      {before && <TalkStill talk={before} className="room__film room__before" />}
      <div className={cx('room__film', from && 'arrive')} ref={place}>
        <Film {...film} soon />
      </div>
      <div className="room__words arrive" data-comes>
        <FoundTitle talk={talk} marks={finds.title} role="t-heading" />
        <FoundMeta talk={talk} />
        {isApart && <ToldInPlace className="room__about" talk={talk} finds={finds} only="about" />}
      </div>
      <div className="room__told arrive" data-comes>
        <ToldInPlace talk={talk} finds={finds} only={isApart ? 'found' : undefined} {...found} />
      </div>
    </>
  );
}
