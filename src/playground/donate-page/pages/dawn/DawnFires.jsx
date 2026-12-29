import { useRef, useState } from 'react';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { DawnGlimpse } from './DawnGlimpse.jsx';
import { DawnRound } from './DawnRound.jsx';
import { photoOf } from './photos.js';
import './dawn-fires.css';

// The glimpses of each fire, as many as there are: the first is seen in its round
const GLIMPSES = {
  isht: [photoOf('glimpse-garlanded', '60% 50%')],
  guru: [photoOf('garden-satsang', '64% 40%'), photoOf('glimpse-seekers', '50% 50%')],
  sadhana: [photoOf('flow-awakening', '36% 24%')],
  sangha: [photoOf('seva-field', '52% 34%'), photoOf('flow-kirtan', '50% 40%')],
  seva: [photoOf('seva-cloth', '26% 40%')],
};

/**
 * The five fires, five rounds on a flat arc (a row to swipe on a phone). A press opens its photograph large, out of its round, and there one goes through
 * the others of that fire; the one seen last goes back into the round and stays there.
 */
export function DawnFires({ heading, text, five, close }) {
  // Which of its photographs each fire shows, by its emblem's name
  const [seen, setSeen] = useState({});
  const [open, setOpen] = useState(null);
  const windows = useRef({});
  const buttons = useRef({});
  const photoAt = (emblem) => seen[emblem] ?? 0;
  const fire = open && five.find(({ emblem }) => emblem === open);
  return (
    <Section id="dawn-fires" column={false} className="dawn-fires">
      <SectionHead id="dawn-fires" align="center" title={heading} intro={text} />
      <ul className="dawn-fires__row no-bar" role="list">
        {five.map(({ name, emblem }) => (
          <li key={emblem} className="dawn-fires__one">
            <button ref={(el) => (buttons.current[emblem] = el)} type="button" className="dawn-fires__button" aria-haspopup="dialog" onClick={() => setOpen(emblem)}>
              <DawnRound
                photo={GLIMPSES[emblem][photoAt(emblem)]}
                sizes="216px"
                windowRef={(el) => (windows.current[emblem] = el)}
                isAway={open === emblem}
                className="dawn-fires__round"
              />
              <Emblem name={emblem} className="dawn-fires__emblem" />
              <span className="t-heading-s">{name}</span>
            </button>
          </li>
        ))}
      </ul>
      {fire && (
        <DawnGlimpse
          name={fire.name}
          close={close}
          photos={GLIMPSES[open]}
          at={photoAt(open)}
          onAt={(i) => setSeen({ ...seen, [open]: i })}
          round={() => windows.current[open]}
          opener={buttons.current[open]}
          onGone={() => setOpen(null)}
        />
      )}
    </Section>
  );
}
