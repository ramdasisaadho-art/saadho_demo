import { Away, Words } from '../../tasks/Words.jsx';

/** What a task says of itself, down to what is asked: under it one answers (Say.jsx). isNamed: its title isn't said over it already */
export function Asked({ task, isNamed }) {
  const { title, wrong, oddPart, words = [], links = [], ask, state, isArchived } = task;
  const isOpen = !isArchived && state !== 'done';
  return (
    <>
      {isNamed && !wrong && <h2 className="talk__title t-highlight">{title}</h2>}
      {(wrong || oddPart) && <p className="talk__wrong t-body-s">There is a mistake in this card’s file. {wrong ?? oddPart}</p>}
      <Words tree={words} className="t-body-s" />
      {links.length > 0 && (
        <ul className="talk__links t-body-s">
          {links.map(({ name, to }) => <li key={name + to}><Away to={to}>{name}</Away></li>)}
        </ul>
      )}
      {ask && isOpen && <p className="talk__ask t-body-s t-strong">{ask}</p>}
    </>
  );
}
