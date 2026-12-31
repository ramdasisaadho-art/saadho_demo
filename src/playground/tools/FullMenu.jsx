import { useEffect, useRef } from 'react';
import { stillAt, useMadeStills } from '../../board/madeStills.js';
import { write } from './address.js';
import { groupsOf, nameOfVersion } from './pieces.js';
import './full-menu.css';

/**
 * All versions of a whole page (FullPage.jsx), by their groups, each with its small picture (src/board/stills.js) and its name. A press shows
 * one, and the menu stays, so that one can look at the next. Up and down go through them.
 * isComing: the one asked for isn't there yet;  children: what stands at the foot
 */
export function FullMenu({ id, piece, version, isComing, onStep, children }) {
  const made = useMadeStills();
  const box = useRef(null);
  const isFirst = useRef(true);

  // The one on show stays in sight, and the keyboard on it
  useEffect(() => {
    const one = box.current.querySelector('[aria-current]');
    one?.scrollIntoView({ block: isFirst.current ? 'center' : 'nearest', behavior: 'instant' });
    if (isFirst.current || box.current.contains(document.activeElement)) one?.focus({ preventScroll: true });
    isFirst.current = false;
  }, [version]);

  const onKeyDown = (e) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by || !box.current.contains(e.target)) return;
    e.preventDefault();
    onStep(by);
  };
  return (
    <div className="full-menu tool__glass" id={id} role="group" aria-label="All designs" onKeyDown={onKeyDown}>
      <div className="full-menu__scrolls" ref={box}>
        {groupsOf(piece).map(({ title, versions }) => (
          <section key={title ?? 'all'} className="full-menu__group">
            {title && <h2 className="full-menu__title t-meta tool__quiet">{title}</h2>}
            {versions.map((one) => {
              const picture = stillAt(made, piece.name, one);
              return (
                <button
                  key={one}
                  type="button"
                  className="full-menu__one tool__press t-meta"
                  aria-current={one === version ? 'true' : undefined}
                  data-coming={(one === version && isComing) || undefined}
                  onClick={() => write({ version: one })}
                >
                  <span className="full-menu__picture">{picture && <img src={picture} alt="" loading="lazy" decoding="async" />}</span>
                  <span className="full-menu__name">{nameOfVersion(piece, one)}</span>
                </button>
              );
            })}
          </section>
        ))}
      </div>
      <div className="full-menu__foot">{children}</div>
    </div>
  );
}
