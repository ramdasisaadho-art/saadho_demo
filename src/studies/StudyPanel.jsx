import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { bringIntoSight, useIsThere } from './onPage.js';
import { PartOutline } from './PartOutline.jsx';
import { usePiecesOf } from './piecesOf.js';
import { SetSample } from './icons/SetSample.jsx';
import { choose } from './study.js';
import { wordsOf } from './wordsOf.js';
import './study-panel.css';

/** A hand going over the lines moves nothing; one that rests on a line goes to its part (ms). */
const RESTS = 450;
/** How long a part that has just been chosen keeps its line, before it is to be seen as it is (ms). */
const SHOWS = 1400;

const labelOf = ({ options, current }) => options.find((o) => o.name === current)?.label ?? 'a mix of your own';
const isChanged = ({ current, own }) => current !== undefined && current !== own;
const partialWords = ' It draws only these: the rest stays as on the site.';

/**
 * Everything that can be changed on a page, one line for each: what it is, and what is chosen. Going over a
 * line, or the keyboard on it, draws a line round its part of the page. A press opens it: its designs, in place
 * of the list, and the part in sight. The arrow keys go from line to line, and from design to design.
 * groups:       [{ title?, rows }] (parts.js, setRow.js)
 * at, onAt:     the key of the line that is opened, or null for the list
 * children:     what stands at the list's foot
 */
export function StudyPanel({ id, groups, at, onAt, onClose, children }) {
  const panel = useRef(null);
  const [pointed, point] = useState(null);
  const rows = groups.flatMap((g) => g.rows);
  const open = rows.find((row) => row.group.key === at);
  const shown = rows.find((row) => row.group.key === pointed);
  const under = useUnderPointer(rows, !open);
  const back = useRef(null);

  // The keyboard goes along: into what is opened, and back to its line
  useEffect(() => {
    const find = (what) => panel.current.querySelector(what);
    const to = open ? (find(':checked') ?? find('input')) : back.current && find(`[data-key="${CSS.escape(back.current)}"]`);
    to?.focus({ preventScroll: true });
    if (open) back.current = open.group.key;
  }, [open?.group.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (key) => {
    point(key);
    onAt(key);
  };
  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    if (open) onAt(null);
    else onClose();
  };
  // A press here is none beside what is open on the page: that stays as it is, to be looked at
  const onPointerDown = (e) => e.stopPropagation();

  return (
    <div className="study-panel tool__glass" id={id} ref={panel} role="group" aria-label="What can be changed on this page" {...{ onKeyDown, onPointerDown }}>
      {open ? (
        <Designs key={open.group.key} row={open} onBack={() => onAt(null)} />
      ) : (
        <>
          <div className="study-panel__scrolls" onPointerLeave={() => point(null)} onBlur={() => point(null)} onKeyDown={alongLines}>
            {groups.map(({ title, rows: own }) => (
              <section key={title ?? 'ready'} className="study-panel__group">
                {title && <h2 className="study-panel__title t-meta tool__quiet">{title}</h2>}
                {own.map((row) => (
                  <Line key={row.group.key} row={row} isUnder={row === under} onPoint={point} onOpen={() => go(row.group.key)} />
                ))}
              </section>
            ))}
          </div>
          <div className="study-panel__foot">{children}</div>
          {shown && <PartOutline key={pointed} at={shown.at} name={shown.name} />}
        </>
      )}
    </div>
  );
}

/** Up and down through the lines; right opens one, as Enter does. */
function alongLines(e) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === 'ArrowRight') e.target.click();
  else if (step) {
    const all = [...e.currentTarget.querySelectorAll('button')];
    all[all.indexOf(e.target) + step]?.focus();
  } else return;
  e.preventDefault();
}

function Line({ row, isUnder, onPoint, onOpen }) {
  const { name, short, group, at, show, goes } = row;
  const rest = useRef(0);
  const leave = () => clearTimeout(rest.current);
  useEffect(() => leave, []);
  const come = () => {
    leave();
    onPoint(group.key);
    rest.current = setTimeout(() => {
      const part = at();
      if (part) bringIntoSight(part);
      else if (goes) show[1]();
    }, RESTS);
  };
  return (
    <button
      type="button"
      className={cx('tool__press study-panel__line t-meta', isUnder && 'is-under')}
      data-key={group.key}
      onPointerEnter={come}
      onPointerLeave={leave}
      onFocus={(e) => e.target.matches(':focus-visible') && come()}
      onBlur={leave}
      onClick={onOpen}
    >
      <span className="study-panel__name" data-short={short && ''}>{short ?? name}</span>
      <span className="study-panel__now tool__quiet" data-changed={isChanged(group) || undefined}>
        {isChanged(group) && <span className="visually-hidden">changed: </span>}
        {labelOf(group)}
      </span>
      <span className="tool__chevron tool__quiet" aria-hidden="true" />
    </button>
  );
}

/** One line opened: its designs, the one on show with what is said of it. The panel stays while they are tried. */
function Designs({ row, onBack }) {
  const { name, about, group, path, at, show, goes } = row;
  const id = useId();
  const [isOutlined, outline] = useState(true);
  const isThere = useIsThere(at);
  const isPart = Boolean(path);
  const pieces = usePiecesOf(group);
  const scroller = useRef(null);

  // Its part comes into sight as it is opened, and stays there with a design so much shorter that one would be left behind
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => {
      const part = at();
      if (part) bringIntoSight(part);
    }));
    return () => cancelAnimationFrame(frame);
  }, [at, group.current]);
  useEffect(() => {
    if (goes && !at()) show[1]();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isThere) return undefined;
    outline(true);
    const seen = setTimeout(() => outline(false), SHOWS);
    return () => clearTimeout(seen);
  }, [isThere]);
  // The one on show stays in sight in a long list, also as the pieces come in under it
  useEffect(() => {
    scroller.current.querySelector(':checked')?.parentElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [group.current, pieces.length]);

  return (
    <>
      <div className="study-panel__head" onPointerEnter={() => outline(true)} onPointerLeave={() => outline(false)}>
        <button type="button" className="tool__press study-panel__back t-meta" onClick={onBack} aria-label={`${name}. Back to everything`}>
          <span className="tool__chevron tool__chevron--back tool__quiet" aria-hidden="true" />
          <span id={id}>{name}</span>
        </button>
        {about && <p className="study-panel__about t-meta tool__quiet">{about}</p>}
      </div>
      {isPart && !isThere && (
        <div className="study-panel__away">
          <p className="t-meta tool__quiet">It isn’t on the page just now.</p>
          {show && <button type="button" className="tool__press study-panel__show t-meta" onClick={() => { scroller.current.querySelector(':checked').focus({ preventScroll: true }); show[1](); }}>{show[0]}</button>}
        </div>
      )}
      <div className="study-panel__scrolls" role="radiogroup" aria-labelledby={id} ref={scroller} data-pictures={group.options.some((o) => o.preview) || undefined}>
        {group.options.map((o) => {
          const isOn = o.name === group.current;
          const words = o.about ?? (isOn && (o.set ? o.set.about + (o.set.isPartial ? partialWords : '') : wordsOf(path, o.name)));
          return (
            <label key={o.name} className="tool__press study-panel__choice t-meta">
              <input type="radio" className="study-panel__radio" name={id} checked={isOn} onChange={() => choose(group, o.name)} />
              {o.preview && <img className="study-panel__picture" src={o.preview} alt="" width="28" height="28" />}
              <span className="study-panel__name">{o.label}</span>
              {o.note && <span className="study-panel__note">{o.note}</span>}
              {o.set && <SetSample set={o.set} />}
              {words && <span className={cx('study-panel__words', !isOn && 'tool__quiet')}>{words}</span>}
            </label>
          );
        })}
      </div>
      {pieces.length > 0 && (
        <div className="study-panel__foot study-panel__pieces">
          <p className="t-meta tool__quiet">In the playground</p>
          {pieces.map(({ title, href }) => (
            <a key={href} className="tool__press t-meta" href={href}>
              {title}
              <span className="tool__chevron tool__quiet" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
      {isOutlined && isThere && <PartOutline at={at} name={name} />}
    </>
  );
}

/** The line whose part is under the pointer, as it goes over the page: the innermost, where one lies in another. */
function useUnderPointer(rows, isOn) {
  const [key, set] = useState(null);
  const latest = useRef(rows);
  latest.current = rows;
  const look = useCallback((e) => {
    const parts = e.target.closest?.('.study-bar') ? [] : latest.current.map((row) => [row, row.at()]).filter(([, el]) => el?.contains(e.target));
    const [row] = parts.reduce((inner, one) => (!inner[1] || inner[1].contains(one[1]) ? one : inner), []);
    set(row?.group.key ?? null);
  }, []);
  useEffect(() => {
    if (!isOn) return undefined;
    document.addEventListener('pointerover', look, { passive: true });
    return () => document.removeEventListener('pointerover', look);
  }, [isOn, look]);
  return isOn ? rows.find((row) => row.group.key === key) : undefined;
}
