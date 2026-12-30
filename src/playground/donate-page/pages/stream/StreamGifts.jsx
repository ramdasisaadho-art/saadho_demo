import { useId, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './stream-gifts.css';

/** The four gifts of giving: a word in Hindi and its name. A press opens the words of one, and closes the one before it; none is open at first. items: words.dana's */
export function StreamGifts({ items }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <ul className="stream-gifts">
      {items.map(({ title, hindi, text }, i) => (
        <li key={title} className="stream-gifts__one">
          <h3>
            <button type="button" className="stream-gifts__ask" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => setOpen(i === open ? null : i)}>
              <span className="stream-gifts__hindi" lang="hi">{hindi}</span>
              <span className="stream-gifts__name t-statement-s">{title}</span>
              <PenIcon name="down" className="stream-gifts__sign" />
            </button>
          </h3>
          <div className="stream-gifts__told" id={`${id}-${i}`} inert={i !== open}>
            <p className="t-body">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
