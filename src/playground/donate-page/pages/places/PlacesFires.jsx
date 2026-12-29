import { useMemo, useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { GalleryStatus } from '#sections/Gallery/GalleryStatus.jsx';
import { useCentre } from '#sections/Gallery/useCentre.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { FIRES } from './photos.js';
import './places-fires.css';

/** The one it opens on: the sangha, as the heading has it. */
const FIRST = 3;

/**
 * The five fires, a photograph for each, in the site's own gallery (useCentre): the one in the middle is lit, those beside it wait in the dark.
 * Their names stand under it, and lead there. words: words.fires
 */
export function PlacesFires({ words }) {
  const row = useRef(null);
  const items = useRef([]);
  const { at, told, goTo, onKeyDown } = useCentre(row, items, FIRES.length, FIRST);
  const captioned = useMemo(() => words.five.map(({ name }, i) => ({ ...FIRES[i].photo, caption: name })), [words.five]);
  return (
    <Section id="fires" surface="night" column={false} className="places-fires">
      <SectionHead align="center" id="fires" title={words.heading} intro={words.text} />
      <div ref={arrives}>
        <ol ref={row} className="places-fires__row no-bar" tabIndex={0} onKeyDown={onKeyDown} aria-labelledby={headingId('fires')}>
          {FIRES.map(({ photo, shape }, i) => (
            <li key={photo.name} ref={(el) => void (items.current[i] = el)} className={cx('places-fires__one', i === at && 'is-lit')} style={{ '--shape': shape }} onClick={i === at ? undefined : () => goTo(i)}>
              <Photo photo={photo} />
            </li>
          ))}
        </ol>
        <ul className="places-fires__names">
          {words.five.map(({ name }, i) => (
            <li key={name}>
              <button type="button" className={cx('places-fires__name t-statement-s', i === at && 'is-lit')} aria-pressed={i === at} onClick={() => goTo(i)}>{name}</button>
            </li>
          ))}
        </ul>
        <GalleryStatus photos={captioned} told={told} />
      </div>
    </Section>
  );
}
