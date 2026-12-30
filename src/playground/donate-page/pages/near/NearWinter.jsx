import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { Facts } from '../../given/Facts.jsx';
import { WALKERS } from './cuts.js';
import { NearButtons } from './NearButtons.jsx';
import { NearCut } from './NearCut.jsx';
import { CARDS } from './photos.js';
import './near-winter.css';

/**
 * Winter Seva, while the campaign runs. Five people with blankets in their arms walk towards one through the night, and as one scrolls they come so near that
 * they step over the photograph's lower edge, onto our paper. Each is a cut of the one photograph; those in front come faster than those behind.
 * words: words.winter
 */
export function NearWinter({ words, onGift }) {
  const { night, wide, people, shadow } = WALKERS;
  return (
    <section id="winter" className="near-winter" aria-labelledby={headingId('winter')}>
      <div className="near-winter__way">
        <div className="near-winter__stage">
          <div className="near-winter__night" data-nav="dark">
            <div className="near-winter__scene near-winter__scene--ground">
              <picture>
                <source media="(min-width: 861px)" srcSet={wide.src} />
                <img src={night.src} srcSet={night.srcSet} sizes="110vw" className="near-winter__ground" alt="Five volunteers walk along the river steps at night, folded blankets in their arms" loading="lazy" decoding="async" />
              </picture>
            </div>
            <div className="near-winter__dark" />
          </div>
          <div className="near-winter__sky">
            <div className="container">
              <p className="near-winter__pill t-label">{words.pill}</p>
              <h2 className="near-winter__title t-title" id={headingId('winter')}>{words.heading}</h2>
            </div>
          </div>
          <div className="near-winter__paper" aria-hidden="true">
            <div className="near-winter__scene near-winter__scene--shadow"><NearCut cut={shadow} /></div>
          </div>
          <div className="near-winter__scene" aria-hidden="true">
            {people.map((cut) => <NearCut key={cut.name} cut={cut} className="near-winter__one" />)}
          </div>
        </div>
      </div>
      <div className="container near-winter__low">
        <p className="near-winter__text t-body">{words.text}</p>
        <Facts facts={words.facts} whole className="near-winter__facts t-statement-s" />
        <NearButtons buttons={words.buttons} onGift={onGift} />
      </div>
      <ul className="near-winter__cards container">
        {words.cards.map((says, i) => (
          <li key={says} className="near-winter__card">
            <img src={CARDS[i].src} alt={CARDS[i].alt} style={{ objectPosition: CARDS[i].position }} loading="lazy" decoding="async" />
            <p className="near-winter__says t-statement-s">{says}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
