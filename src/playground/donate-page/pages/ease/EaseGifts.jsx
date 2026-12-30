import { useId, useState } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Photo } from '#components/Photo.jsx';
import { QuoteSaffron } from '#components/QuotePainting.jsx';
import { GIVER } from './pictures.js';
import './ease-gifts.css';

/**
 * What giving does in the one who gives. Its picture is what the gift of the first screen turns out to be (ease.css): it waits in the window while the page
 * goes by beside it, first the title and the four gifts, then the sentence. The quotation has the page to itself.
 */
export function EaseGifts({ dana }) {
  return (
    <section className="ease-gifts" aria-labelledby="ease-gifts-title">
      <div className="ease-gifts__beside">
        <div className="ease-gifts__way">
          <div className="ease-gifts__picture">
            <Photo className="ease-gifts__photo" photo={GIVER} eager />
          </div>
        </div>
        <div className="ease-gifts__says">
          <div className="ease-gifts__head">
            <p className="ease-gifts__eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="t-title" id="ease-gifts-title">{dana.heading}</h2>
            <Gifts items={dana.items} />
          </div>
          <p className="ease-gifts__intro t-statement-m" ref={arrives}>{dana.intro}</p>
        </div>
      </div>
      <div className="container ease-gifts__last">
        <p className="ease-gifts__sanskrit t-heading" lang="sa" ref={arrives}>{dana.sanskrit}</p>
        <QuoteSaffron size="t-title" name={dana.quote.name}><p>{dana.quote.text}</p></QuoteSaffron>
      </div>
    </section>
  );
}

/** The four: the word of the tradition and its name; what it means comes under it, one at a time, as one asks for it. */
function Gifts({ items }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <ul className="ease-gifts__list">
      {items.map(({ title, hindi, text }, i) => (
        <li key={title} className="ease-gift" data-open={i === open ? '' : undefined}>
          <h3>
            <button type="button" className="ease-gift__press" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => setOpen(i === open ? null : i)}>
              <span className="ease-gift__hindi t-heading" lang="hi">{hindi}</span>
              <span className="ease-gift__name t-statement-s">{title}</span>
              <PenIcon name="down" />
              <span className="ease-gift__under"><BrushLine /></span>
              <BrushLine />
            </button>
          </h3>
          <div className="ease-gift__opens" id={`${id}-${i}`} inert={i !== open}>
            <div><p className="ease-gift__text t-body">{text}</p></div>
          </div>
        </li>
      ))}
    </ul>
  );
}
