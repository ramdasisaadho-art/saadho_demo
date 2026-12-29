import { useId, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { STREAMS } from './photos.js';
import './both-streams.css';

/**
 * Two sacred streams: two photographs side by side, one wide and one narrow, and under them what the wide one's offering does. A press on the narrow one
 * makes it the wide one.
 */
export function BothStreams({ words }) {
  const id = useId();
  const [at, setAt] = useState(0);
  return (
    <Section id="streams" surface="sand" column={false} className="both-streams">
      <SectionHead id="streams" className="both-streams__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
      <div className="both-streams__pair" data-at={at}>
        {words.groups.map(({ title }, i) => (
          <h3 key={title} className={cx('both-stream', i === at && 'is-on')}>
            <span className="both-stream__photo"><Photo photo={STREAMS[i]} sizes="(min-width: 861px) 62vw, 100vw" /></span>
            <button type="button" className="both-stream__button t-heading" aria-expanded={i === at} aria-controls={`${id}${i}`} onClick={() => setAt(i)}>
              <span>{title} <ArrowIcon className="both-stream__sign icon-arrow--sm" /></span>
            </button>
          </h3>
        ))}
      </div>
      <div className="both-streams__told">
        {words.groups.map(({ title, items }, i) => (
          <ul key={title} id={`${id}${i}`} className={cx('both-streams__items', i === at && 'is-on')} inert={i !== at}>
            {items.map((item) => (
              <li key={item.title}>
                <h4 className="t-heading">{item.title}</h4>
                <p className="both-streams__text t-body-s">{item.text}</p>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </Section>
  );
}
