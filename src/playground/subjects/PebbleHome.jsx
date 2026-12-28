import { useLayoutEffect, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useEscape } from '#lib/hooks.js';
import { words } from '../tools/shared/useSubjects.js';
import './pebble-home.css';

/**
 * The pebble that hangs in the header, as far as a way to choose a subject needs it: its "Every subject" grows it into
 * a paper that takes the height of what is in it and follows it. The real one is src/sections/parts/list/bar/BarPebble.jsx.
 * name: the subject on show;  isOpen, toggle();  children: what is on the paper;  foot: under it
 */
export function PebbleHome({ name, isOpen, toggle, foot, children }) {
  const paper = useRef(null);
  const line = useRef(null);
  const on = useRef(null);
  const every = useRef(null);
  useEscape(isOpen, toggle);
  useLayoutEffect(() => {
    if (!isOpen && on.current.contains(document.activeElement)) every.current.focus({ preventScroll: true });
  }, [isOpen]);
  // The window on the paper is as large as what it shows
  useLayoutEffect(() => {
    const el = paper.current;
    const measure = () => {
      el.style.setProperty('--w', `${line.current.offsetWidth}px`);
      el.style.setProperty('--h', `${line.current.offsetHeight + on.current.offsetHeight}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(line.current);
    watch.observe(on.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div className={cx('pebble-home', isOpen && 'is-grown')}>
      <div className="pebble-home__paper" ref={paper}>
        <div className="pebble-home__line" ref={line}>
          <span className="t-heading">2026</span>
          <button type="button" className="pebble-home__every t-body-s" ref={every} aria-expanded={isOpen} onClick={toggle}>
            {name ?? words.subjects.every}
            <PenIcon name="down" />
          </button>
          <PenIcon name="search" className="pebble-home__search" />
        </div>
        <button type="button" className="pebble-home__close" aria-label={words.subjects.close} inert={!isOpen} onClick={toggle}>
          <PenIcon name="close" />
        </button>
        <div className="pebble-home__on" ref={on} inert={!isOpen}>
          {children}
          <div className="pebble-home__foot t-body-s">{foot}</div>
        </div>
      </div>
    </div>
  );
}
