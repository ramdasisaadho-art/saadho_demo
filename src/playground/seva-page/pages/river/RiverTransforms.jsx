import { arrives } from '#components/arrive/arrives.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import Video from '../../given/Video.jsx';
import './river-transforms.css';

/** How seva transforms you: six points, a drop of the river over each, and the talk they come from at the river's foot. words: `transforms` */
export function RiverTransforms({ words: { eyebrow, heading, intro, items, video } }) {
  return (
    <Section id="transforms" column={false} className="seva-river-transforms">
      <div className="seva-river-transforms__sides">
        <div>
          <SectionHead id="transforms" eyebrow={eyebrow} title={heading} intro={intro} />
          <ul className="seva-river-transforms__list">
            {items.map(({ title, text }) => (
              <li key={title} ref={arrives}>
                <Ornament name="drop" className="seva-river-transforms__drop" />
                <h3 className="t-heading">{title}</h3>
                <p className="seva-river-transforms__text t-body">{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="seva-river-transforms__talk" ref={arrives}>
          <div className="seva-river-transforms__video">
            <Video />
          </div>
          <p className="seva-river-transforms__watch t-label">{video.watch}</p>
          <p className="t-heading">
            <a className="seva-river-transforms__link" href={video.href}>{video.title}</a>
          </p>
        </div>
      </div>
    </Section>
  );
}
