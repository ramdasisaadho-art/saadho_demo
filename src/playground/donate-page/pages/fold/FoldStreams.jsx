import { arrives } from '#components/arrive/arrives.js';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { FoldPanel, FoldPaper } from './FoldPaper.jsx';
import { FoldPhoto } from './FoldPhoto.jsx';
import './fold-streams.css';

/** Where an offering flows: a card folded once, a stream on each side of the crease, lying over the ashram's hall. words: `streams` */
export function FoldStreams({ words: { eyebrow, heading, intro, groups } }) {
  return (
    <section className="fold-streams" aria-labelledby={headingId('fold-streams')}>
      <FoldPhoto name="ashram-hall" at="78% 36%" near={1.2} narrow={{ at: '62% 34%' }} className="fold-streams__photo" />
      <div className="container">
        <div ref={arrives}>
          <FoldPaper className="fold-streams__card">
            <FoldPanel className="fold-streams__head">
              <SectionHead id="fold-streams" align="center" eyebrow={eyebrow} title={heading} intro={intro} className="fold-streams__title" />
            </FoldPanel>
            {groups.map((group) => (
              <FoldPanel key={group.title} className="fold-streams__stream">
                <h3 className="fold-streams__name t-heading">{group.title}</h3>
                <ul className="fold-streams__items">
                  {group.items.map(({ title, text }) => (
                    <li key={title}>
                      <h4 className="t-heading-s">{title}</h4>
                      <p className="fold-streams__text t-body-s">{text}</p>
                    </li>
                  ))}
                </ul>
              </FoldPanel>
            ))}
          </FoldPaper>
        </div>
      </div>
    </section>
  );
}
