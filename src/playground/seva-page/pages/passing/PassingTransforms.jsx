import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import Video from '../../given/Video.jsx';
import { PassingWindow } from './PassingWindow.jsx';
import './passing-transforms.css';

// One for each point, in their order. On the site the content names them
const PHOTOS = [
  { photo: 'seva-tree', at: '0% 40%', narrow: '76% 40%', grow: 1.2 },
  { photo: 'seva-beyond-cities', at: '0% 78%', narrow: '56% 60%', grow: 1.18, tall: 1.28 },
  { photo: 'seva-field', at: '0% 30%', narrow: '59% 40%', grow: 1.28 },
  { photo: 'seva-hero-8507', at: '0% 12%', narrow: '50% 20%', grow: 1.2 },
  { photo: 'seva-moment-ghat-shawl', at: '50% 37%', narrow: '50% 52%' },
  { photo: 'garden-satsang', at: '60% 40%', narrow: '70% 40%' },
];

/** How seva transforms you: six photographs from edge to edge go by, and the words of each stand still at one place on the screen. Then the talk about it. */
export function PassingTransforms({ eyebrow, heading, intro, items, video }) {
  return (
    <section id="transforms" aria-labelledby={headingId('transforms')}>
      <div className="passing-transforms__head program-section program-section--sand">
        <div className="container">
          <SectionHead id="transforms" eyebrow={eyebrow} title={heading} intro={intro} align="center" />
        </div>
      </div>
      <ol className="passing-transforms">
        {items.map(({ title, text }, i) => (
          <PassingWindow as="li" key={title} className="passing-transforms__one" {...PHOTOS[i]}>
            <div className="passing-transforms__words">
              <h3 className="section-item__name t-title">{title}</h3>
              <p className="section-item__words t-body">{text}</p>
            </div>
          </PassingWindow>
        ))}
      </ol>
      <div className="passing-transforms__video program-section program-section--night" data-nav="dark">
        <div className="passing-transforms__film">
          <Video />
          <p className="section-item__label t-label">{video.watch}</p>
          <h3 className="section-item__name t-heading-l">
            <a className="passing-transforms__talk" href={video.href}>{video.title}</a>
          </h3>
        </div>
      </div>
    </section>
  );
}
