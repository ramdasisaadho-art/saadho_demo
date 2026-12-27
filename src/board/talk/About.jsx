import { useState } from 'react';
import { Pictures } from '../../tasks/Pictures.jsx';
import { Viewer } from '../../tasks/Viewer.jsx';
import { Away, Words } from '../../tasks/Words.jsx';

/** What a task says of itself: its words, pictures and links, and what is asked. isNamed: its title isn't said over it already */
export function About({ task, isNamed }) {
  const { title, wrong, oddPart, words = [], pictures = [], links = [], ask, state, isArchived } = task;
  // The picture that is seen large, and what was pressed for it
  const [large, setLarge] = useState(null);
  const isOpen = !isArchived && state !== 'done';
  return (
    <>
      {isNamed && !wrong && <h2 className="talk__title t-body-s t-strong">{title}</h2>}
      {(wrong || oddPart) && <p className="talk__wrong t-body-s">There is a mistake in this card’s file. {wrong ?? oddPart}</p>}
      <Words tree={words} className="t-body-s" />
      {pictures.length > 0 && <Pictures pictures={pictures} onOpen={(i, from) => setLarge({ i, from })} />}
      {large && <Viewer pictures={pictures.filter((one) => !one.isMissing)} first={large.i} from={large.from} onClose={() => setLarge(null)} />}
      {links.length > 0 && (
        <ul className="talk__links t-body-s">
          {links.map(({ name, to }) => <li key={name + to}><Away to={to}>{name}</Away></li>)}
        </ul>
      )}
      {ask && isOpen && <p className="talk__ask t-body-s t-strong">{ask}</p>}
    </>
  );
}
