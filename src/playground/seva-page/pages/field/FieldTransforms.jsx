import { Emblem } from '#components/icons/Emblem.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import '#sections/parts/section-item.css';
import Video from '../../given/Video.jsx';
import './field-transforms.css';

// One for each point, in their order. On the site the content names them
const EMBLEMS = ['bhakti', 'dhyan', 'sangha', 'seva', 'karma', 'guru'];

/** How seva transforms you: six points, each under an emblem that is painted as one comes to it; then the talk about it, on a sheet of paper. */
export function FieldTransforms({ eyebrow, heading, intro, items, video }) {
  return (
    <Section id="transforms" surface="sand" column={false}>
      <SectionHead id="transforms" eyebrow={eyebrow} title={heading} intro={intro} align="center" mark={<TitleMark className="field-transforms__stroke" name="rule-m" />} />
      <ul className="field-transforms__points">
        {items.map(({ title, text }, i) => (
          <li key={title} className="field-transforms__point">
            <Emblem name={EMBLEMS[i]} className="field-transforms__emblem" />
            <div>
              <h3 className="section-item__name t-heading">{title}</h3>
              <p className="section-item__words t-body">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="field-transforms__sheet">
        <div className="field-transforms__film"><Video /></div>
        <div className="field-transforms__about">
          <p className="section-item__label t-label">{video.watch}</p>
          <h3 className="section-item__name t-heading-l">
            <a className="field-transforms__talk" href={video.href}>{video.title}</a>
          </h3>
        </div>
      </div>
    </Section>
  );
}
