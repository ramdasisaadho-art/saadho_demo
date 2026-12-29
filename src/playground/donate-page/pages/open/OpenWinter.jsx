import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { Facts } from '../../given/Facts.jsx';
import { OpenButtons } from './OpenButtons.jsx';
import { OpenPhoto, Unscripted } from './OpenPhoto.jsx';
import { cut, WINTER } from './photos.js';
import './open-winter.css';

/** Winter Seva, as what opens (layer/OpenLayer.jsx): what is done, the caps and the socks. */
export const winterOf = ({ pill, text, cards, buttons }, onGift) => [
  {
    key: 'winter-seva',
    name: pill,
    photo: WINTER.gift,
    gift: buttons.find((button) => button.gift).gift,
    body: (
      <>
        <p className="t-body-s">{text}</p>
        <div className="dana-open-cards">
          {cards.map((name, i) => (
            <figure key={name}>
              <Photo photo={cut(WINTER.cards[i], 'at')} sizes="(min-width: 861px) 200px, 45vw" />
              <figcaption className="t-statement-s">{name}</figcaption>
            </figure>
          ))}
        </div>
        <OpenButtons buttons={buttons} onGift={onGift} />
      </>
    ),
  },
];

/** Winter Seva: a large photograph, which opens, and in sight beside it what it is, when, and the buttons. */
export function OpenWinter({ words, pages: [{ key, name, photo, body }], places, onOpen, onGift }) {
  return (
    <Section id="winter" column={false}>
      <div className="dana-open-winter">
        <div ref={arrives}>
          <OpenPhoto as="h3" className="dana-open-winter__photo" photo={photo} name={name} large ref={(el) => (places.current[key] = el)} onOpen={(e) => onOpen(key, e)} sizes="(min-width: 861px) 55vw, 100vw" />
        </div>
        <div className="dana-open-winter__words">
          <h2 className="t-title" id={headingId('winter')}>{words.heading}</h2>
          <Facts facts={words.facts} className="dana-open-winter__facts t-statement-s" />
          <OpenButtons buttons={words.buttons} onGift={onGift} />
          <Unscripted>{body}</Unscripted>
        </div>
      </div>
    </Section>
  );
}
