import { useState } from 'react';
import { leaveWord } from '#studies/showPart.js';
import { ALL } from '../../playground/tools/look.js';
import { PAGES, wordOf } from '../../playground/tools/places.js';
import { chooses } from '../address.js';
import { isOnSite } from '../cards.js';
import { CLOSE } from './look.js';
import { More } from './More.jsx';
import { Standing } from './Standing.jsx';
import './about.css';

/**
 * The version on show in words: its name, how it stands, what is different in it, and what else one can do with it.
 * leads: where a link pressed in it goes on its page, or null;  again(): plays it anew;  viewOf(view): the address of a screen, or of all
 * toVersions(): brings all the versions into sight, where they are further down; or null
 */
export function About({ card, version, look, leads, again, viewOf, toVersions, isSmall, isNarrow }) {
  const { name, note, standing } = version;
  const { address } = standing;
  const isThere = isOnSite(version);
  const [isOpen, setOpen] = useState(false);
  const { view, ownWay, states, grounds } = look;
  const hasMore = states.length > 1 || grounds.length > 1;

  // Where it goes from here: from close up to the screens, and back
  const other = view === CLOSE
    ? { to: isNarrow ? 'phone' : ALL, says: 'On a phone, tablet and laptop' }
    : isSmall ? { to: null, says: 'Close up' } : !isNarrow && view !== ALL && { to: null, says: 'All three screens' };
  const part = () => PAGES[card.page]?.parts[card.key.split('/')[1]];
  return (
    <section className="about-version" aria-label="The version on show">
      <div className="about-version__line">
        <h2 className="t-highlight">{name}</h2>
        <Standing standing={standing} />
      </div>
      {note && <p className="about-version__note t-body-s">{note}</p>}
      <div className="about-version__line t-meta">
        {toVersions && <button type="button" className="playground__link" onClick={toVersions}>All {card.versions.length} versions</button>}
        {other && <a className="playground__link" {...chooses(viewOf(other.to))}>{other.says}</a>}
        {address && <a className="playground__link" href={address} onClick={() => isThere && part() && leaveWord(address, wordOf(part()))}>{isThere ? 'See it on its page' : 'Try it on its page'}</a>}
        {ownWay && <button type="button" className="playground__link" onClick={again}>Play again</button>}
        {hasMore && <button type="button" className="about-version__more" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>More <span className="chevron" aria-hidden="true" /></button>}
      </div>
      {leads && <p className="about-version__leads t-meta" role="status">On its page this leads to <a className="playground__link" href={leads}>{leads}</a></p>}
      {isOpen && <More look={look} on={look.groundOf(version.version)} />}
    </section>
  );
}
