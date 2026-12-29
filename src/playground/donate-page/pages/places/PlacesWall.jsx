import { useEffect, useRef, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { GIFTS } from './photos.js';
import { usePlaces } from './usePlaces.js';
import './places-wall.css';

// How long the lines take to move, in ms: a breath
const BREATH = 1100;

/**
 * The four gifts of giving, on one wall of photographs that fills the window. Each has its own corner, and stays there: what moves are the lines
 * between them. As one scrolls, one after another opens wide and the others make room. A press opens one, too.
 *
 * items: words.dana.items
 */
export function PlacesWall({ items }) {
  // The one that is open, or -1: all four alike, as the wall comes
  const [open, setOpen] = useState(-1);
  // …and the one the words are laid out for: they go, and come again where there is room now
  const [told, setTold] = useState(-1);
  const bands = useRef([]);
  const words = useRef(null);
  const { stage, picture, place } = usePlaces(GIFTS, (i) => `${i} ${open}`, { duration: BREATH });

  useEffect(() => {
    // The upper edge of the window, as a line: the band it lies in says which gift is open
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect: at } of entries) {
          const i = bands.current.indexOf(target);
          if (isIntersecting) setOpen(i);
          else if (i === 0 && at.top > 0) setOpen(-1);
        }
      },
      { rootMargin: '0px 0px -99.9% 0px' },
    );
    bands.current.forEach((band) => watch.observe(band));
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (open === told) return undefined;
    return onceDone(afterTransitions(words.current, (t) => t.effect.target === words.current), () => setTold(open));
  }, [open, told]);

  return (
    <div className="places-wall" data-nav="dark">
      {items.map((item, i) => (
        <span key={item.title} ref={(el) => void (bands.current[i] = el)} className="places-wall__band" style={{ '--i': i }} aria-hidden="true" />
      ))}
      <div ref={stage} className="places-wall__stage">
        <div className="places-wall__panes" data-open={open} aria-hidden="true">
          {items.map((item, i) => (
            <span key={item.title} ref={place(`${i} ${open}`)} className="places-wall__pane" />
          ))}
        </div>
        {GIFTS.map((photo, i) => (
          <figure key={photo.name} ref={picture(i)} className={cx('places-wall__photo places-wall__pane', (i === open || open < 0) && 'is-open')}>
            <Photo photo={photo} eager />
          </figure>
        ))}
        <ol ref={words} className="places-wall__words" data-open={told} data-hush={open === told ? undefined : ''}>
          {items.map(({ title, hindi, text }, i) => (
            <li key={title} className={cx('places-wall__pane places-wall__gift', i === told && 'is-open', told >= 0 && i !== told && 'is-small')}>
              <p className={cx('places-wall__hindi', told < 0 ? 't-heading-l' : 't-title')} lang="hi">{hindi}</p>
              <h3 className={i === told ? 't-heading-l' : 't-statement-s'}>
                <button type="button" className="places-wall__title" aria-pressed={i === open} onClick={() => setOpen(i)}>{title}</button>
              </h3>
              <p className="places-wall__text t-body">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
