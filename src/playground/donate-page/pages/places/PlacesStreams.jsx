import { useId, useState } from 'react';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { STREAMS } from './photos.js';
import './places-streams.css';

/** The sentences between the first and the last, which the slide of Annadanam has already. */
const middleOf = (text) => text.split(/(?<=\.) /).slice(1, -1).join(' ');

/**
 * The two streams: two rows of photographs, each as wide as it likes, that drift past each other as one scrolls. One of them says its words, in
 * its own light; the mouse, a press or the keyboard goes to another. On a phone the rows are swiped.
 *
 * words: words.streams;  annadanam: words.extra.annadanam
 */
export function PlacesStreams({ words, annadanam }) {
  const id = useId();
  const [open, setOpen] = useState('0 0');
  return (
    <Section id="streams" column={false} className="places-streams">
      <div className="places-streams__head">
        <SectionHead id="streams" eyebrow={words.eyebrow} title={words.heading} />
        <p className="places-streams__intro t-body">{words.intro}</p>
      </div>
      {words.groups.map((group, g) => (
        <div key={group.title} className={`places-streams__group places-streams__group--${g ? 'back' : 'on'}`}>
          <h3 className="places-streams__name t-heading">{group.title}</h3>
          <ul className="places-streams__row no-bar">
            {group.items.map(({ title, text }, i) => {
              const key = `${g} ${i}`;
              const { photo, wide } = STREAMS[g][i];
              const opens = () => setOpen(key);
              return (
                <li key={title} className={cx('places-stream', open === key && 'is-open')} style={{ '--wide': wide }}>
                  <button type="button" className="places-stream__press" aria-pressed={open === key} aria-labelledby={`${id}-${g}-${i}`} aria-describedby={`${id}-${g}-${i}-says`} onClick={opens} onFocus={opens} onPointerEnter={(e) => e.pointerType === 'mouse' && opens()}>
                    <span className="places-stream__photo">
                      <Photo photo={photo} />
                      <span className="places-stream__text t-body" id={`${id}-${g}-${i}-says`}>{text}</span>
                    </span>
                    <span className="places-stream__title t-heading" id={`${id}-${g}-${i}`}>{title}</span>
                  </button>
                </li>
              );
            })}
            {g === 1 && (
              <li className="places-stream places-stream--said">
                <p className="t-highlight">{middleOf(annadanam)}</p>
              </li>
            )}
          </ul>
        </div>
      ))}
    </Section>
  );
}
