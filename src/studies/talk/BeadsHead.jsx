import { useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { FindIn } from '#components/talks/read/FindIn.jsx';
import { cx } from '#lib/cx.js';
import './beads-head.css';

/**
 * What stands over the mala: its title, finding a word, and the other language by its own name. Finding, the
 * title gives way: the magnifier goes to the left end and draws the brush's line behind it, and the field is there.
 * All of it is there all the time, so a press halfway turns it from where it is.
 * titleId: for the section's name;  ref: the whole of it
 * words, text, find: as a design is given them (read/README.md)
 */
export function BeadsHead({ titleId, words, text, find, ref }) {
  const place = useRef(null);
  const other = text.languages.find(({ isOn }) => !isOn);

  // Where the magnifier stands before its words, whatever their length and the room there is
  useLayoutEffect(() => {
    const head = ref.current;
    const put = () => {
      const on = head.getBoundingClientRect();
      const { left, top } = place.current.getBoundingClientRect();
      head.style.setProperty('--glass-x', `${left - on.left}px`);
      head.style.setProperty('--glass-y', `${top - on.top}px`);
    };
    put();
    const seen = new ResizeObserver(put);
    seen.observe(head);
    seen.observe(place.current.parentElement);
    return () => seen.disconnect();
  }, [ref, text.language]);

  // What was typed goes with the field, not before it
  const [last, setLast] = useState('');
  if (find.isOpen && last !== find.query) setLast(find.query);

  return (
    <div className={cx('beads-head', find.isOpen && 'is-finding')} ref={ref}>
      <div className="beads-head__rest" inert={find.isOpen}>
        <h2 className="beads-head__title t-heading" id={titleId}>
          {words.title}
        </h2>
        <button type="button" className="beads-head__tool t-meta" ref={find.button} aria-label={words.find} onClick={find.open}>
          <span className="beads-head__place" ref={place} />
          <span className="beads-head__said">{words.find}</span>
        </button>
        {other && (
          <button type="button" className="beads-head__tool t-meta" onClick={other.choose}>
            <span className="visually-hidden">{words.readIn} </span>
            <span lang={other.key}>{other.name}</span>
          </button>
        )}
      </div>
      <div className="beads-head__field" inert={!find.isOpen}>
        <FindIn bare words={words} find={find.isOpen ? find : { ...find, query: last }} />
      </div>
      <span className="beads-head__stroke" />
      <span className="beads-head__glass">
        <PenIcon name="search" />
      </span>
    </div>
  );
}
