import { cx } from '#lib/cx.js';
import { DoorPhoto } from './DoorPhoto.jsx';
import './door-row.css';

/** How many doors a row can have: each has a value of its own that says how far it is open (door-row.css) */
export const MOST = 6;

const sum = (terms) => (terms.length ? terms.join(' + ') : '0');
const openOf = (i) => `var(--doors-open-${i})`;

/**
 * Doors side by side, of which one is open: it is wide, the others are narrow, and each photograph stays as it is, only more or less of it is seen.
 *
 * doors:  [{ key, title, photo, named?, below? }]: named: its name stands on it; below: what stands under it, and is as wide
 * row:    useDoorRow's
 * label:  what they are, read out
 * as:     the heading each name is ('h2'), if it is one
 * canClose: the open one closes again when it is pressed (a row where none need be open)
 * sizes, eager: the photographs'
 */
export function DoorRow({ doors, row, label, as: Name = 'div', canClose = false, className, sizes, eager }) {
  const { at, go, isSwiped, parts, onKeyDown } = row;
  const all = doors.map((_, i) => i);
  const style = {
    '--doors-count': doors.length,
    ...Object.fromEntries(all.map((i) => [`--doors-open-${i}`, i === at ? 1 : 0])),
  };
  return (
    <div className={cx('doors-row', className)} style={style}>
      <div className="doors-row__scroll no-bar" ref={parts.row}>
        <div className="doors-row__way">
          {all.map((i) => (
            <span key={i} className="doors-row__stop" ref={(el) => (parts.stops.current[i] = el)} style={{ '--i': i }} aria-hidden="true" />
          ))}
          <ul
            className="doors-row__stage"
            ref={parts.stage}
            aria-label={label}
            onKeyDown={onKeyDown}
            style={{ '--doors-any': sum(all.map(openOf)), '--doors-at': sum(all.map((i) => `${i} * ${openOf(i)}`)) }}
          >
            {doors.map(({ key, title, photo, named, below }, i) => {
              const isOpen = i === at;
              const stays = isOpen && (isSwiped || !canClose);
              return (
                <li key={key} className={cx('doors-row__door', isOpen && 'is-open')} style={{ '--i': i, '--doors-own': openOf(i), '--doors-before': sum(all.slice(0, i).map(openOf)), '--doors-keeps': photo.keeps }}>
                  <Name className="doors-row__heading">
                    <button type="button" className="doors-row__press" data-door={key} aria-label={title} aria-expanded={isOpen} aria-disabled={stays || undefined} onClick={stays ? undefined : () => go(isOpen ? null : i)}>
                      <span className="doors-row__frame" style={{ '--tint': photo.tint }}>
                        <DoorPhoto photo={photo} sizes={sizes} eager={eager} fetchPriority={eager && i === 0 ? 'high' : undefined} />
                        {named && <span className="doors-row__shade" />}
                      </span>
                      {named && (
                        <>
                          <span className="doors-row__name doors-row__name--narrow t-highlight" aria-hidden="true">{title}</span>
                          <span className="doors-row__name doors-row__name--wide t-title-s" aria-hidden="true">{title}</span>
                        </>
                      )}
                    </button>
                  </Name>
                  {below && <div className="doors-row__below">{below}</div>}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
