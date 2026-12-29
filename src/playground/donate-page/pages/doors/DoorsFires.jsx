import { Emblem } from '#components/icons/Emblem.jsx';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { DoorRow } from './DoorRow.jsx';
import { FIRE_PHOTOS } from './photos.js';
import { useDoorRow } from './useDoorRow.js';
import './doors-fires.css';

const ID = 'doors-fires';

/** Glimpses of the Sangha: a door for each of the five fires, all alike until one is pressed; it opens then, so that its photograph is seen whole. */
export function DoorsFires({ heading, text, five }) {
  const row = useDoorRow(five.length, null);
  const doors = five.map(({ name, emblem }) => ({
    key: emblem,
    title: name,
    photo: FIRE_PHOTOS[emblem],
    below: (
      <p className="doors-fires__name t-heading-s">
        <Emblem name={emblem} className="doors-fires__emblem" />
        <span className="doors-fires__word">{name}</span>
      </p>
    ),
  }));
  return (
    <Section id={ID} column={false} className="doors-fires">
      <SectionHead id={ID} title={heading} titleSize="small" intro={text} className="doors-fires__head" />
      <DoorRow className="doors-fires__doors" doors={doors} row={row} label={heading} canClose sizes="(width < 960px) 90vw, 460px" />
      <GalleryStatus photos={five.map(({ name }) => ({ caption: name }))} told={row.told} />
    </Section>
  );
}
