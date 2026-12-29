import { useId, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './meal-stream.css';

/**
 * One stream: its photograph, and low on it its name and the names of what it carries. A press on one of these and the photograph grows quiet, and what is
 * said of it comes up out of it, over the names, which stay where they are; the same press lets it go. title, items: [{ title, text }]
 */
export function MealStream({ photo, title, items }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <div className="meal-stream" data-open={open === null ? undefined : ''} data-photo={photo.name} data-nav="picture">
      <Photo photo={photo} sizes="(min-width: 861px) 80vw, 240vw" />
      <div className="meal-stream__words">
        <h3 className="t-title">{title}</h3>
        <div className="meal-stream__room">
          <div className="meal-stream__says">
            {items.map(({ title: name, text }, i) => (
              <p key={name} id={`${id}${i}`} className={cx('meal-stream__text t-statement-m', i === open && 'is-on')} aria-hidden={i !== open}>{text}</p>
            ))}
          </div>
        </div>
        <ul className="meal-stream__names">
          {items.map(({ title: name }, i) => (
            <li key={name}>
              <button type="button" className="meal-stream__name t-heading" aria-expanded={i === open} aria-controls={`${id}${i}`} onClick={() => setOpen(i === open ? null : i)}>
                <span>{name}</span> <ArrowIcon className="icon-arrow--sm" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
