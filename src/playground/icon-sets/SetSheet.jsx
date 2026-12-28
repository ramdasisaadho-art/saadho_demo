import { PlayRing } from '#components/talks/PlayRing.jsx';
import { SetIcon } from '#studies/icons/SetIcon.jsx';
import { SetPart } from '#studies/icons/SetPart.jsx';
import { OWN_SET, PARTS, setNamed } from '#studies/icons/sets.js';
import './set-sheet.css';

/** Every name of the site's list, in the order it is looked at, and how large it is where it mostly stands (px). */
const SIZES = {
  search: 20, narrow: 20, close: 16, down: 13, forward: 18, step: 21, exit: 21,
  play: 19, theater: 19, again: 20, save: 18, share: 18, link: 18, tick: 18,
  question: 15, invitation: 36, time: 18, picture: 20, switch: 30,
  youtube: 40, instagram: 40, facebook: 40, linkedin: 40, email: 40,
};
const RING = { isOn: true, isPlaying: false, second: 0 };

/** Sets under each other. Two switches: off, and on. What a partial set hasn't is the site's, and pale. */
export function SetSheet({ sets }) {
  return sets.map((set) => (
    <section key={set.name} className="set-sheet" aria-label={set.title}>
      <h2 className="t-heading">{set.title}</h2>
      <ul>
        {Object.entries(SIZES).flatMap(([name, size]) => (name === 'switch' ? [[name, size], ['switch, on', size]] : [[name, size]])).map(([name, size]) => (
          <li key={name} className="t-meta" data-on={name.endsWith(', on') || undefined} data-lent={(set.isPartial && !set.drawings[name]) || undefined}>
            <SetIcon set={set} name={name.split(',')[0]} size={48} />
            <SetIcon set={set} name={name.split(',')[0]} size={size} />
            {name}
          </li>
        ))}
        {Object.keys(PARTS).filter((name) => set.drawings[name]).map((name) => (
          <li key={name} className="t-meta">
            <SetPart set={set} name={name} size={48} />
            <SetPart set={set} name={name} size={22} />
            {PARTS[name].title}
          </li>
        ))}
        <li className="t-meta set-sheet__ring" data-lent={!set.playButton || undefined}>
          <PlayRing Face={set.playButton ?? setNamed(OWN_SET).playButton} film={RING} of={600} words={{ play: `Play, ${set.title}` }} onPress={() => {}} />
          play button
        </li>
      </ul>
    </section>
  ));
}
