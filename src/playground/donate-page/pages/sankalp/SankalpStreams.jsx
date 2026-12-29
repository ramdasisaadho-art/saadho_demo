import { arrives } from '#components/arrive/arrives.js';
import { InkLine } from '#components/icons/BrushIcons.jsx';
import { STREAMS } from './photos.js';
import { SankalpPart } from './SankalpPart.jsx';
import { SankalpPhoto } from './SankalpPhoto.jsx';
import './sankalp-streams.css';

/** Two sacred streams, after the ashram's roof seen from above. words: `streams` */
export const SankalpStreams = ({ words: { eyebrow, heading, intro, groups } }) => (
  <>
    <div className="sankalp-streams__plate container">
      <SankalpPhoto photo={STREAMS} className="sankalp-streams__photo" />
    </div>
    <SankalpPart
      id="streams"
      className="sankalp-streams"
      label={eyebrow}
      title={heading}
      wide={groups.map(({ title, items }) => (
        <div key={title} className="sankalp-streams__group" ref={arrives}>
          <InkLine className="sankalp-streams__line" />
          <h3 className="sankalp-streams__name t-heading">{title}</h3>
          <ul className="sankalp-streams__items">
            {items.map((item) => (
              <li key={item.title}>
                <h4 className="t-heading-s">{item.title}</h4>
                <p className="sankalp-streams__text t-body">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    >
      <p className="sankalp-streams__intro t-lede">{intro}</p>
    </SankalpPart>
  </>
);
