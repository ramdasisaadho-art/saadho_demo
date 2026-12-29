import { Emblem } from '#components/icons/Emblem.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import Video from '../../given/Video.jsx';
import { BrushTitle } from './BrushTitle.jsx';
import './brush-transforms.css';

/** What stands beside each of the six, in their order. */
const EMBLEMS = ['bhakti', 'dhyan', 'sangha', 'seva', 'karma', 'guru'];

/** What seva does, in six points, each beside its emblem. The head and the video stay in sight beside them where there is room. */
export function BrushTransforms({ words: { eyebrow, heading, intro, items, video } }) {
  return (
    <Section id="transforms" surface="sand" column={false} className="seva-brush-part">
      <div className="seva-brush-transforms">
        <div className="seva-brush-transforms__side">
          <SectionHead id="transforms" eyebrow={eyebrow} title={<BrushTitle>{heading}</BrushTitle>} intro={intro} className="seva-brush-transforms__head" />
          <div className="seva-brush-transforms__video">
            <Video />
            <MoreLink hint={video.watch} label={video.title} href={video.href} className="seva-brush-transforms__way" />
          </div>
        </div>
        <ul className="seva-brush-transforms__items">
          {items.map(({ title, text }, i) => (
            <li key={title} className="seva-brush-transforms__item">
              <Emblem name={EMBLEMS[i % EMBLEMS.length]} className="seva-brush-transforms__emblem" />
              <div>
                <h3 className="section-item__name t-heading">{title}</h3>
                <p className="section-item__words t-body">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
