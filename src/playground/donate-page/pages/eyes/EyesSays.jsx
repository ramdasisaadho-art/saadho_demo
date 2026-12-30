import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Quote } from '#components/Quote.jsx';
import { SectionHead, SectionIntro, headingId } from '#sections/parts/SectionHead.jsx';
import { useArrivals } from '#lib/hooks.js';
import { unfold } from '#lib/unfold.js';
import '#sections/parts/section-item.css';
import './eyes-says.css';

const ID = 'dana';

/** What giving does inside the giver, a few words at a time beside her: its name; Gurudev's sentence; the four gifts. */
export function EyesSays({ dana: { sanskrit, eyebrow, heading, quote, intro, items } }) {
  return (
    <section className="eyes-says" aria-labelledby={headingId(ID)}>
      <div className="eyes-says__name">
        <div className="container eyes-says__screen">
          <div className="eyes-says__words">
            <p className="eyes-says__sanskrit t-hindi" lang="sa">{sanskrit}</p>
            <SectionHead id={ID} eyebrow={eyebrow} title={heading} className="eyes-says__head" />
          </div>
        </div>
      </div>
      <div className="container eyes-says__quote">
        <div className="eyes-says__words">
          <Quote quote={quote.text} name={quote.name} size="l" marks />
        </div>
      </div>
      <div className="eyes-says__gifts">
        <div className="container">
          <div className="eyes-says__words">
            <SectionIntro className="eyes-says__intro" intro={intro} />
            <Gifts items={items} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** The four, each only its Hindi word and its name; a press opens what it says. They come one after another as one reaches them. */
function Gifts({ items }) {
  const id = useId();
  const all = useRef([]);
  const { reached, from, mark } = useArrivals(all);
  const [open, setOpen] = useState([]);
  const toggle = (i) => unfold(all.current[i], () => flushSync(() => setOpen((was) => (was.includes(i) ? was.filter((one) => one !== i) : [...was, i]))));

  return (
    <ul className="eyes-gifts">
      {items.map(({ title, hindi, text }, i) => {
        const isOpen = open.includes(i);
        return (
          <li key={title} ref={(el) => { all.current[i] = el; }} className="eyes-gift" data-open={isOpen || undefined} data-arrived={mark(i)}>
            <div className="eyes-gift__in" data-lit={i < reached || undefined} style={{ '--i': Math.max(0, i - from) }}>
              <h3 className="t-heading">
                <button type="button" className="eyes-gift__name" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => toggle(i)}>
                  <span className="eyes-gift__hindi t-hindi" lang="hi">{hindi}</span>
                  <span className="section-item__name">{title}</span>
                  <PenIcon name="down" className="eyes-gift__sign" />
                </button>
              </h3>
              <p className="eyes-gift__words section-item__words t-body" id={`${id}-${i}`}>{text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
