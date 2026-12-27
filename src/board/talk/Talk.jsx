import { useState } from 'react';
import { Pictures } from '../../tasks/Pictures.jsx';
import { Viewer } from '../../tasks/Viewer.jsx';
import { sayWhen } from '../../tasks/when.js';
import { AsWritten, Away, Words } from '../../tasks/Words.jsx';
import './talk.css';

/**
 * What a card is about in words, and what was said about it, to be read.
 * version: the one of its versions on show, which a comment is about; null of a task alone
 */
export function Talk({ card }) {
  return card.tasks.map((task) => <Told key={task.name} task={task} isNamed={task.title !== card.name} />);
}

/** One of its tasks. isNamed: its title isn't said over it already */
function Told({ task, isNamed }) {
  const { title, wrong, oddPart, words = [], pictures = [], links = [], ask, feedback = [] } = task;
  // The picture that is seen large, and what was pressed for it
  const [large, setLarge] = useState(null);
  return (
    <section className="told" aria-label={title}>
      {isNamed && <h2 className="t-highlight">{title}</h2>}
      {(wrong || oddPart) && <p className="told__wrong t-body-s">There is a mistake in this task’s file. {wrong ?? oddPart}</p>}
      <Words tree={words} className="t-body-s" />
      {ask && <p className="told__ask t-body-s">{ask}</p>}
      {pictures.length > 0 && <Pictures pictures={pictures} onOpen={(i, from) => setLarge({ i, from })} />}
      {large && <Viewer pictures={pictures.filter((one) => !one.isMissing)} first={large.i} from={large.from} onClose={() => setLarge(null)} />}
      {links.map(({ name, to }) => <Away key={name + to} to={to} className="playground__link t-body-s">{name}</Away>)}
      {feedback.map(({ who, when, words: said, tree }, i) => (
        <div key={i} className="told__said t-body-s">
          <p className="t-meta"><span className="t-strong">{who}</span> <span className="playground__quiet">{sayWhen(when)}</span></p>
          {tree ? <Words tree={tree} /> : <AsWritten words={said} />}
        </div>
      ))}
    </section>
  );
}
