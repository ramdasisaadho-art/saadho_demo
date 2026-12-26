import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import './written-title.css';

/** The smallest a name's letters get, of a title's; longer still, it is cut off. */
const SMALLEST = 0.75;

/**
 * A head's title that says what is on show: "Talks", and "on Love" written after it, from the left as a pen
 * goes. Its first word never moves. Another name goes by light, and the new one is written where it stood.
 * A name with no room beside the first words has the line for itself, also without script; one longer than the
 * line has somewhat smaller letters.
 * title: "Talks";  of: "Talks on", said before a name;  name: null for everything
 * className, tabIndex …: the h1's
 */
export function WrittenTitle({ title, of, name = null, className, ...rest }) {
  // What stood there before is on its way out; nothing is as the page opens
  const [{ now, before, isWritten }, setTold] = useState({ now: name, before: null });
  if (now !== name) setTold({ now: name, before: now, isWritten: true });

  const named = useRef(null);
  useLayoutEffect(() => {
    const el = named.current;
    if (!el) return;
    const fit = () => {
      el.style.removeProperty('--fit');
      const part = el.clientWidth / el.scrollWidth;
      if (part < 1) el.style.setProperty('--fit', Math.max(SMALLEST, part - 0.01));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement);
    return () => watch.disconnect();
  }, [name]);

  const on = of.slice(title.length).trim();
  /** What is said after the title: ["on", "Love"]; "Talks you saved" says the title itself. */
  const after = (text) => (!text ? [] : text.startsWith(title) ? [null, text.slice(title.length).trim()] : [on, text]);
  const [link, own] = after(name);
  const [linkBefore, ownBefore] = after(before);
  return (
    <h1 {...rest} className={cx('written-title', isWritten && 'is-written', className)}>
      <span className="written-title__said" key={name}>
        <span className="written-title__lead">
          {title}
          {link && <span className={cx('written-title__on', !linkBefore && 'is-new')}> {link}</span>}
        </span>
        {own && <> <span className="written-title__name" ref={named}>{own}</span></>}
      </span>
      {before && (
        <span className="written-title__said is-gone" key={`${before} gone`} aria-hidden="true">
          <span className="written-title__lead">
            <span className="written-title__unseen">{title}</span>
            {linkBefore && <span className={link && 'written-title__unseen'}> {linkBefore}</span>}
          </span>
          <span className="written-title__name">{ownBefore}</span>
        </span>
      )}
    </h1>
  );
}
