import { useId, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './apart-gifts.css';

/** The four gifts of giving: a word in Hindi and a name. One that is pressed opens to what it says, and the one that was open closes. items: [{ title, hindi, text }] */
export function ApartGifts({ items }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <ul className="apart-gifts">
      {items.map(({ title, hindi, text }, i) => {
        const isOpen = i === open;
        return (
          <li key={title} className="apart-gifts__gift" data-open={isOpen || undefined}>
            <h3>
              <button type="button" className="apart-gifts__name" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                <span className="apart-gifts__hindi" lang="hi">{hindi}</span>{' '}
                <span className="t-heading">{title}</span>
                <PenIcon name="down" className="apart-gifts__sign" />
              </button>
            </h3>
            <div className="apart-gifts__fold" id={`${id}-${i}`} inert={!isOpen}>
              <div className="apart-gifts__in">
                <p className="apart-gifts__text t-body">{text}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
