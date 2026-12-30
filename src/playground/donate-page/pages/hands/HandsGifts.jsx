import { BrushLine } from '#components/icons/BrushLine.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { Facts } from '../../given/Facts.jsx';
import { HandsButtons } from './HandsButtons.jsx';
import './hands-gifts.css';

/** What each of the gifts is, on a paper that comes over the hands. words: words.hero, its slides in this page's order */
export function HandsGifts({ words, onGift }) {
  return (
    <section className="hands-gifts" aria-label={words.label}>
      <ul className="hands-gifts__list" role="list">
        {words.slides.map(({ key, title, line, last, facts, buttons }) => (
          <li key={key} className="hands-gifts__one" ref={arrives}>
            <BrushLine />
            <h2 className="hands-gifts__title t-title-s">{title}</h2>
            <div className="hands-gifts__says">
              <p className="hands-gifts__line t-body">{line}</p>
              {last && <p className="hands-gifts__last t-statement-s">{last}</p>}
              {facts && <Facts className="hands-gifts__facts t-body-s" facts={facts} whole />}
              <HandsButtons buttons={buttons} onGift={onGift} quiet />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
