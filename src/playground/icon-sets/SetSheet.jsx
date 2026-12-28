import { SIGNS } from '#components/icons/iconSet.js';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import { SetIcon } from '#studies/icons/SetIcon.jsx';
import { OWN_PARTS, SetPart } from '#studies/icons/SetPart.jsx';
import './set-sheet.css';

/** Every name of the site's list, in the order it is looked at, and how large it is where it mostly stands (px). */
const SIZES = {
  search: 20, narrow: 20, close: 16, down: 13, forward: 18, step: 21, exit: 21,
  play: 19, theater: 19, again: 20, save: 18, share: 18, link: 18, tick: 18,
  question: 16, invitation: 36, time: 18, picture: 20, switch: 30, choice: 26, either: 26,
  youtube: 40, instagram: 40, facebook: 40, linkedin: 40, email: 40,
};
/** Those that are seen in two ways, and what the second is called. */
const SECOND = { switch: 'on', choice: 'chosen', either: 'chosen' };
/** The same for the signs that are components. */
const PART_SIZES = { quotation: 28, profile: 22, shareSign: 44, stepBead: 8, stepFlame: 14, stepThread: 44, rowDot: 24 };
const RING = { isOn: true, isPlaying: false, second: 0 };

/** Sets under each other. A switch and an answer are there twice: off, and on. What a partial set hasn't is the site's, and pale. */
export function SetSheet({ sets }) {
  return sets.map((set) => (
    <section key={set.name} className="set-sheet" aria-label={set.title}>
      <h2 className="t-heading">{set.title}</h2>
      <ul>
        {Object.entries(SIZES).flatMap(([name, size]) => (SECOND[name] ? [[name, size], [`${name}, ${SECOND[name]}`, size]] : [[name, size]])).map(([name, size]) => (
          <li key={name} className="t-meta" data-on={name.includes(',') || undefined} data-lent={(set.isPartial && !set.drawings[name.split(',')[0]]) || undefined}>
            <SetIcon set={set} name={name.split(',')[0]} size={48} />
            <SetIcon set={set} name={name.split(',')[0]} size={size} />
            {name}
          </li>
        ))}
        {Object.entries(PART_SIZES).map(([name, size]) => (
          <li key={name} className="t-meta" data-lent={(set.isPartial && !set.drawings[name]) || undefined}>
            <SetPart set={set} name={name} size={48} isActive />
            {name === 'rowDot' ? <span className="set-sheet__row">{[0, 1, 2].map((i) => <SetPart key={i} set={set} name={name} size={24} isActive={i === 1} />)}</span> : <SetPart set={set} name={name} size={size} />}
            {SIGNS[name]}
          </li>
        ))}
        <li className="t-meta set-sheet__ring" data-lent={(set.isPartial && !set.drawings.playButton) || undefined}>
          <PlayRing Face={set.drawings.playButton ?? OWN_PARTS.playButton} film={RING} of={600} words={{ play: `Play, ${set.title}` }} onPress={() => {}} />
          {SIGNS.playButton}
        </li>
      </ul>
    </section>
  ));
}
