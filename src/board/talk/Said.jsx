import { useState } from 'react';
import { AsWritten, Words } from '../../tasks/Words.jsx';
import { sayWhen } from '../../tasks/when.js';
import { cardAt, chooses } from '../address.js';
import './said-on.css';

const YOU = 'You';

/** Taken together: what the owner said, and what was answered to it. [[entry, …], …], the newest last. */
function roundsOf(entries) {
  const rounds = [];
  entries.forEach((entry, i) => {
    if (!i || (entry.who === YOU && entries[i - 1].who !== YOU)) rounds.push([]);
    rounds.at(-1).push({ ...entry, i });
  });
  return rounds;
}

/** What was said and what was done about it. The last of it is seen, down to an answer; what came before opens at a press. */
export function Said({ entries, card, task }) {
  const [isWhole, setWhole] = useState(false);
  const rounds = roundsOf(entries).reverse();
  const last = rounds[0].some(({ who }) => who !== YOU) ? 1 : 2;
  const shown = isWhole ? rounds : rounds.slice(0, last);
  return (
    <div className="said-on">
      {shown.map((round) => (
        <ol key={round[0].i} className="said-on__round">
          {round.map(({ i, ...entry }) => <Entry key={i} entry={entry} card={card} task={task} />)}
        </ol>
      ))}
      {rounds.length > last && <button type="button" className="talk__more t-meta" aria-expanded={isWhole} onClick={() => setWhole(!isWhole)}><span className="chevron" aria-hidden="true" />{isWhole ? 'Only the last' : 'Earlier'}</button>}
    </div>
  );
}

function Entry({ entry: { who, when, on, words, tree }, card, task }) {
  return (
    <li className="said-on__one t-body-s">
      <p className="said-on__who t-meta">
        <span className="t-strong">{who}</span> {when && sayWhen(when)}{on && (card.versions.length > 1 || !card.versions.some(({ id }) => id === on)) && <>, <OnVersion id={on} card={card} task={task} /></>}
      </p>
      {tree ? <Words tree={tree} /> : <AsWritten words={words} />}
    </li>
  );
}

/** The version something was said about: a press shows it, if it is there still. */
function OnVersion({ id, card, task }) {
  const version = card.versions.find((one) => one.id === id);
  return version ? <a className="said-on__which" {...chooses(cardAt(card.key, { task: task.name, version: id }))}>about “{version.name}”</a> : <>about a version that is gone</>;
}
