import { useRef } from 'react';
import { Quote } from '#components/Quote.jsx';
import { useArrival } from '#lib/hooks.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { Door } from './DoorPhoto.jsx';
import { GiftButton } from './GiftButton.jsx';
import { OPEN_DOOR } from './photos.js';
import './doors-nitya.css';

const ID = 'doors-nitya';

/** Giving every month: in the one dark band of the page, the door that stays open. Warm light falls out of it onto the floor. */
export function DoorsNitya({ eyebrow, heading, quote, text, button, onGift }) {
  const place = useRef(null);
  const { arrived, mark } = useArrival(place, 0.35);
  return (
    <Section id={ID} surface="night" column={false} className="doors-nitya">
      <div className="doors-columns">
        <div className="doors-nitya__place" ref={place} data-lit={arrived || undefined} data-arrived={mark}>
          <span className="doors-nitya__light" aria-hidden="true"><span /></span>
          <Door photo={OPEN_DOOR} className="doors-nitya__door" sizes="(width < 860px) 100vw, 840px" />
        </div>
        <div className="doors-nitya__words">
          <SectionHead id={ID} eyebrow={eyebrow} title={heading} className="doors-nitya__head" />
          <Quote quote={quote.text} name={quote.name} size="m" marks />
          <p className="doors-nitya__text t-body">{text}</p>
          <GiftButton button={button} onGift={onGift} />
        </div>
      </div>
    </Section>
  );
}
