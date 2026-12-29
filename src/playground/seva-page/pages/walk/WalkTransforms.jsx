import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import Video from '../../given/Video.jsx';
import './walk-transforms.css';

/** How seva transforms you: the head at the foot of the video, then the six points, which go down the page like footsteps, left and right. */
export function WalkTransforms({ eyebrow, heading, intro, items, video }) {
  return (
    <Section id="transforms" column={false}>
      <div className="walk-transforms">
        <SectionHead id="transforms" className="walk-transforms__head" eyebrow={eyebrow} title={heading} intro={intro} />
        <div className="walk-transforms__video">
          <Video />
          <MoreLink className="walk-transforms__watch" hint={video.watch} label={video.title} href={video.href} />
        </div>
      </div>
      <ul className="walk-steps">
        {items.map(({ title, text }) => (
          <li key={title} className="walk-steps__step">
            <h3 className="section-item__name t-heading">{title}</h3>
            <p className="walk-steps__words section-item__words t-body">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
