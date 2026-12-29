import { useEffect, useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { SwipeButton } from '../../../given/SwipeButton.jsx';
import { cut } from '../photos.js';
import './open-story.css';

/**
 * An opened photograph and its words. Where there are more, the photographs are a row one swipes, the browser's own, and the words follow; the name of the
 * next stands under them, with the button that brings it.
 * pages, at: OpenLayer.jsx;  onTurn(index): another one is in front
 */
export function OpenStory({ pages, at, onTurn, hint, titleId }) {
  const row = useRef(null);
  const next = (at + 1) % pages.length;

  // Turned, the phone's window has another width
  const now = useRef(at);
  useEffect(() => {
    now.current = at;
  }, [at]);
  useEffect(() => {
    let { clientWidth } = row.current;
    const watch = new ResizeObserver(() => {
      if (!row.current || row.current.clientWidth === clientWidth) return;
      clientWidth = row.current.clientWidth;
      row.current.scrollTo({ left: now.current * clientWidth, behavior: 'instant' });
    });
    watch.observe(row.current);
    return () => watch.disconnect();
  }, []);

  const goTo = (index) => row.current.scrollTo({ left: index * row.current.clientWidth, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step || !pages[at + step]) return;
    e.preventDefault();
    goTo(at + step);
  };

  return (
    <section className="dana-open-story" onKeyDown={onKeyDown}>
      <div ref={row} className="dana-open-story__row no-bar" onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => onTurn(Math.round(scrollLeft / clientWidth))}>
        {pages.map(({ key, photo }, i) => (
          <div key={key} className="dana-open-story__frame" data-shot={i === at ? '' : undefined}>
            <Photo photo={cut(photo, 'opened')} sizes="(min-width: 861px) 50vw, 100vw" eager />
          </div>
        ))}
      </div>
      <div className="dana-open-story__side">
        <div className="dana-open-story__stack">
          {pages.map(({ key, name, body }, i) => (
            <div key={key} className={cx('dana-open-story__words', i === at && 'is-on')} inert={i !== at}>
              <h2 className="dana-open-story__name t-title" id={i === at ? titleId : undefined} tabIndex={-1}>{name}</h2>
              <div className="dana-open-story__body" data-comes={i === at ? '' : undefined}>{body}</div>
            </div>
          ))}
        </div>
        {pages.length > 1 && (
          <div className="dana-open-story__next" data-comes="">
            <span className="t-statement-s">{pages[next].name}</span>
            <SwipeButton label={hint} onClick={() => goTo(next)} />
          </div>
        )}
      </div>
    </section>
  );
}
