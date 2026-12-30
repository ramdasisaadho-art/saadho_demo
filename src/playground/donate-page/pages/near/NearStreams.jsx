import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useArrival } from '#lib/hooks.js';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { GARDEN } from './cuts.js';
import { NearOut } from './NearOut.jsx';
import { STREAMS } from './photos.js';
import './near-streams.css';

function Words({ group }) {
  return (
    <div className="near-stream__words">
      <h3 className="near-stream__title t-title-s">{group.title}</h3>
      <dl className="near-stream__list">
        {group.items.map(({ title, text }) => (
          <div key={title}>
            <dt className="near-stream__name t-statement-s">{title}</dt>
            <dd className="near-stream__text t-body">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Where an offering flows. In the first photograph Gurudev comes forward, over its upper edge; in the second the lamps in the tree are lit as one comes to it. words: words.streams */
export function NearStreams({ words }) {
  const lit = useRef(null);
  const { arrived, mark } = useArrival(lit, 0.45);
  const [garden, tree] = STREAMS;
  return (
    <section id="streams" className="near-streams container" aria-labelledby={headingId('streams')}>
      <SectionHead id="streams" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} className="near-streams__head" />
      <article className="near-stream near-stream--garden">
        <NearOut photo={garden} cut={GARDEN} frame={[0.33, 0.17, 0.965, 0.845]} className="near-stream__garden" />
        <Words group={words.groups[0]} />
      </article>
      <article className="near-stream near-stream--tree">
        <div ref={lit} className={cx('near-stream__tree', arrived && 'is-lit')} data-arrived={mark}>
          <img src={tree.src} alt={tree.alt} style={{ objectPosition: tree.position }} loading="lazy" decoding="async" />
          <span className="near-stream__dusk" />
          <span className="near-stream__glow" />
        </div>
        <Words group={words.groups[1]} />
      </article>
    </section>
  );
}
