import { useId, useState } from 'react';
import { arrivesPainted } from '#components/arrive/arrives.js';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BothFold } from './BothFold.jsx';
import './both-gifts.css';

/** A name whose last word keeps the arrow beside it. */
const ending = (title) => [title.slice(0, title.lastIndexOf(' ') + 1), title.slice(title.lastIndexOf(' ') + 1)];

/**
 * What giving does, as one sentence that goes on from its first half: the brush draws a line of gold under each part as one comes to it. A press opens a
 * part in its place, and the others step back meanwhile; one at a time.
 * lead: how the sentence begins;  items: [{ title, hindi, text }]
 */
export function BothGifts({ lead, items }) {
  const id = useId();
  const [open, setOpen] = useState(null);
  return (
    <div className="both-gifts" data-open={open !== null || undefined} onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}>
      <p className="both-gifts__lead t-title-s">{lead}</p>
      <ul>
        {items.map(({ title, hindi, text }, i) => {
          const isOpen = open === i;
          const [words, last] = ending(title);
          return (
            <li key={title} className="both-gift" data-on={isOpen || undefined} ref={arrivesPainted}>
              <h3 className="t-title-s">
                <button type="button" className="both-gift__button" aria-expanded={isOpen} aria-controls={`${id}${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                  <span className="both-gift__words">
                    {words}
                    <span className="both-gift__last">
                      {last}
                      <ArrowIcon className="both-gift__sign" />
                    </span>
                  </span>
                </button>
              </h3>
              <BothFold id={`${id}${i}`} isOpen={isOpen}>
                <div className="both-gift__told">
                  <p className="both-gift__hindi t-hindi" lang="hi">{hindi}</p>
                  <p className="t-body">{text}</p>
                </div>
              </BothFold>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
