import { useId, useState } from 'react';
import { cx } from '#lib/cx.js';
import { headingId, SectionHead, SectionIntro } from '#sections/parts/SectionHead.jsx';
import { LineDissolve } from './LineDissolve.jsx';
import { LineFold } from './LineFold.jsx';
import { STREAMS } from './photos.js';
import '#sections/parts/section.css';
import './line-streams.css';

/** What the document says of Annadanam besides, and the slide doesn't: its two sentences in the middle. */
const between = (text) => text.split(/(?<=\.)\s+/).slice(1, -1).join(' ');

/** The two streams an offering flows into: two halves of the window. annadanam: words.extra.annadanam */
export function LineStreams({ words, annadanam }) {
  return (
    <section id="streams" className="program-section line-streams" aria-labelledby={headingId('streams')}>
      <div className="container line-streams__head">
        <SectionHead id="streams" className="line-streams__name" eyebrow={words.eyebrow} title={words.heading} />
        <SectionIntro intro={words.intro} className="line-streams__intro" />
      </div>
      <div className="line-streams__halves">
        {words.groups.map((group, i) => (
          <Half key={group.title} group={group} photos={STREAMS[i]} more={{ Annadanam: between(annadanam) }} />
        ))}
      </div>
    </section>
  );
}

/** One stream: the names of what it carries, one of them open, and behind them the photograph of that one. more: what else is said, by name */
function Half({ group, photos, more }) {
  const id = useId();
  const [open, setOpen] = useState(0);
  return (
    <article className="line-half" data-nav="dark">
      <LineDissolve className="line-half__photo" photo={photos[open]} />
      <div className="line-half__words">
        <h3 className="line-half__group t-label">{group.title}</h3>
        <ul>
          {group.items.map(({ title, text }, i) => (
            <li key={title} className={cx('line-half__item', i === open && 'is-open')}>
              <h4>
                <button type="button" className="line-half__name t-title-s" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => setOpen(i)}>{title}</button>
              </h4>
              <div id={`${id}-${i}`}>
                <LineFold isOpen={i === open}>
                  <p className="line-half__text t-body">{text}</p>
                  {more[title] && <p className="line-half__text t-body-s">{more[title]}</p>}
                </LineFold>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
