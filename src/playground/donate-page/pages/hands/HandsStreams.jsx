import { arrives } from '#components/arrive/arrives.js';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { HandsSwing } from './HandsSwing.jsx';
import { HandsView } from './HandsView.jsx';
import { SATSANG } from './photos.js';
import './hands-streams.css';

/** Where it flows. From his hands one goes back until one sits among those who listen; and in the ashram the bells swing on the tree. words: words.streams */
export function HandsStreams({ words }) {
  const [teachings, ashram] = words.groups;
  const says = ({ title, items }) => (
    <div className="hands-streams__says">
      <h3 className="hands-streams__title t-title-s">{title}</h3>
      <dl>
        {items.map((item) => (
          <div key={item.title} className="hands-streams__one" ref={arrives}>
            <dt className="t-statement-s">{item.title}</dt>
            <dd className="hands-streams__text t-body">{item.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
  return (
    <section id="streams" className="hands-streams" aria-labelledby={headingId('streams')}>
      <SectionHead id="streams" className="hands-streams__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
      <div className="hands-streams__part">
        <HandsView className="hands-streams__satsang" photo={SATSANG} moves="back" sizes="(min-width: 861px) 100vw, 300vw" />
        {says(teachings)}
      </div>
      <div className="hands-streams__part hands-streams__part--other">
        <HandsSwing className="hands-streams__tree" />
        {says(ashram)}
      </div>
    </section>
  );
}
