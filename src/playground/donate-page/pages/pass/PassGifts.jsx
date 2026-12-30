import { useId, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './pass-gifts.css';

/**
 * Beside the giving, on the paper: what giving does in the one who gives. Four words of the tradition with their names, no more; press one, and what it means
 * comes under it, one at a time. They ride up just under the paper's edge, and stand still where they belong while the edge goes on.
 */
export function PassGifts({ dana, titleId }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <div className="pass-gifts">
      <div className="pass-gifts__says">
        <p className="pass-gifts__eyebrow t-label">{dana.eyebrow}</p>
        <h2 className="pass-gifts__title t-title" id={titleId}>{dana.heading}</h2>
        <ul>
          {dana.items.map(({ title, hindi, text }, i) => (
            <li key={title} data-open={i === open ? '' : undefined}>
              <h3>
                <button type="button" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => setOpen(i === open ? null : i)}>
                  <span className="pass-gifts__hindi t-heading" lang="hi">{hindi}</span>
                  <span className="pass-gifts__name t-body">{title}</span>
                  <PenIcon name="down" />
                </button>
              </h3>
              <div className="pass-gifts__more" id={`${id}-${i}`}>
                <div><p className="t-body-s">{text}</p></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
