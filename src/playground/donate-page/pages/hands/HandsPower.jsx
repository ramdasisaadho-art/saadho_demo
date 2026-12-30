import { Quote } from '#components/Quote.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { HandsView } from './HandsView.jsx';
import { TILAK } from './photos.js';
import './hands-power.css';

/**
 * What giving does to the one who gives. The photograph stays beside the four of it, and one's look goes from a hand that holds flowers up the other arm to the fingers on a
 * forehead, and then one sees both. words: words.dana
 */
export function HandsPower({ words }) {
  return (
    <section id="power" className="hands-power" aria-labelledby={headingId('power')}>
      <header className="hands-power__head">
        <p className="hands-power__eyebrow t-label">{words.eyebrow}</p>
        <p className="hands-power__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
        <h2 className="hands-power__title t-title" id={headingId('power')}>{words.heading}</h2>
        <Quote className="hands-power__quote" quote={words.quote.text} name={words.quote.name} size="s" />
        <p className="hands-power__intro t-body">{words.intro}</p>
      </header>
      <HandsView className="hands-power__view" photo={TILAK} sizes="(min-width: 861px) 80vw, 220vw" />
      <ol className="hands-power__list" role="list">
        {words.items.map(({ title, hindi, text }) => (
          <li key={title} className="hands-power__one" ref={arrives}>
            <h3 className="t-heading">{title} <span className="hands-power__hindi t-body-s" lang="hi">{hindi}</span></h3>
            <p className="hands-power__text t-body">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
