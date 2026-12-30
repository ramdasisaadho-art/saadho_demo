import { arrives } from '#components/arrive/arrives.js';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { HandsSwing } from './HandsSwing.jsx';
import { HandsView } from './HandsView.jsx';
import { SATSANG } from './photos.js';
import './hands-streams.css';

/**
 * Where it flows. First only his hands, as he speaks, from one side of the window to the other; and one goes back until one sits among those who listen. Then the tree
 * in the ashram, and the bells in it. words: words.streams
 */
export function HandsStreams({ words }) {
  const [teachings, ashram] = words.groups;
  const says = ({ title, items }, name) => (
    <div className={`hands-streams__says hands-streams__says--${name}`}>
      <h3 className="hands-streams__title t-heading">{title}</h3>
      <dl>
        {items.map((item) => (
          <div key={item.title} className="hands-streams__one" ref={arrives}>
            <dt className="t-statement-s">{item.title}</dt>
            <dd className="hands-streams__text t-body-s">{item.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
  return (
    <section id="streams" className="hands-streams" aria-labelledby={headingId('streams')}>
      <HandsView className="hands-streams__satsang" photo={SATSANG} moves="back" sizes="(min-width: 861px) 150vw, 400vw" />
      <div className="hands-streams__teachings">
        <SectionHead id="streams" className="hands-streams__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
        {says(teachings, 'teachings')}
      </div>
      <div className="hands-streams__ashram">
        <HandsSwing className="hands-streams__tree" />
        {says(ashram, 'ashram')}
      </div>
    </section>
  );
}
