import { useId, useState } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './clear-gifts.css';

/**
 * The four gifts, each only its Hindi word and its name. The one that is pressed goes to the head of them, the others step back, and what it says comes under it;
 * pressed again, or by Esc, all four are there. So there is never more than one of them to read.
 */
export function ClearGifts({ items }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <ul className="clear-gifts" data-open={open !== null || undefined} onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}>
      {items.map(({ title, hindi, text }, i) => {
        const isOpen = open === i;
        return (
          <li key={title} className="clear-gift" data-on={isOpen || undefined} style={{ '--i': i }}>
            <h3 className="clear-gift__head" inert={open !== null && !isOpen}>
              <button type="button" className="clear-gift__name" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                <span className="clear-gift__hindi t-heading" lang="hi">
                  {hindi}
                  <BrushLine />
                </span>
                <span className="clear-gift__title t-body">
                  {title}
                  <PenIcon name="down" className="clear-gift__sign" />
                </span>
              </button>
            </h3>
            <p className="clear-gift__text t-body" id={`${id}-${i}`} inert={!isOpen}>{text}</p>
          </li>
        );
      })}
    </ul>
  );
}
