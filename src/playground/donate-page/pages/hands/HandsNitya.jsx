import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { HandsButtons } from './HandsButtons.jsx';
import { HandsView } from './HandsView.jsx';
import { GHAT } from './photos.js';
import './hands-nitya.css';

/**
 * The monthly offering: two hands that meet, alone on the paper; and from them the whole evening flows out over it, as water finds its way. words: words.nitya
 */
export function HandsNitya({ words, onGift }) {
  return (
    <section id="nitya" className="hands-nitya" aria-labelledby={headingId('nitya')}>
      <HandsView className="hands-nitya__view" photo={GHAT} moves="back" sizes="(min-width: 861px) 60vw, 200vw" />
      <div className="hands-nitya__says">
        <p className="hands-nitya__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="hands-nitya__title t-title" id={headingId('nitya')}>{words.heading}</h2>
        <Quote className="hands-nitya__quote" quote={words.quote.text} name={words.quote.name} size="s" />
        <p className="hands-nitya__text t-body">{words.text}</p>
        <HandsButtons buttons={[words.button]} onGift={onGift} />
      </div>
    </section>
  );
}
