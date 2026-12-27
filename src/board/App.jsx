import { useEffect, useLayoutEffect, useRef } from 'react';
import { useAddress } from '../playground/tools/address.js';
import { boardAt, placeOf } from './address.js';
import { Board } from './board/Board.jsx';
import { tileOf, useOpening } from './board/useOpening.js';
import { CardPage } from './card/CardPage.jsx';
import { cardAsked, isOnSite, versionAbout } from './cards.js';
import { Gallery } from './gallery/Gallery.jsx';
import { keepKeyboard } from './keyboard.js';
import { Still } from './Still.jsx';
import { useCards } from './useCards.js';
import '../playground/tools/playground.css';
import './app.css';

keepKeyboard();

/* TODO(component, mid): the board wears classes of the playground's pages: `playground__link` in this file, board/Column,
   card/About and talk/Done, Say and Others, and for them the whole of playground/tools/playground.css is taken in. Once
   those pages are removed, these links are plain blue ones. Give the board a Link of its own (board/Link.jsx + link.css)
   before that, and drop the import. */
/** The board, the gallery or one card, as the address says (address.js). Each has a folder of its own, and is given what it shows. */
export default function App() {
  const place = placeOf(useOpening(useAddress()));
  return place.is === 'still' ? <Still key={`${place.piece} ${place.version}`} piece={place.piece} version={place.version} isAlive className="still--alone" /> : <Places place={place} />;
}

function Places({ place }) {
  const { cards, isAway } = useCards();
  const card = place.is === 'card' && cards ? cardAsked(cards, place.key) : null;
  const list = useReturn(place, card, Boolean(cards));
  useEffect(() => {
    document.title = [card?.name, place.is === 'components' ? 'Components' : 'Board', 'Saadho'].filter(Boolean).join(' · ');
  }, [card?.name, place.is]);

  const says = (words) => <p className="board__none t-body" role="status">{words}</p>;
  return (
    <main id="main" className="board">
      {!cards && isAway && says('The site isn’t answering just now. The board is here again as soon as it’s back.')}
      {cards && place.is === 'board' && <Board cards={cards} place={place} />}
      {cards && place.is === 'components' && <Gallery cards={cards} place={place} />}
      {card && <OpenCard key={card.key} card={card} place={place} back={list} />}
      {cards && place.is === 'card' && !card && says(<>There is no such card any more. <a className="playground__link" href={boardAt()}>To the board</a></>)}
    </main>
  );
}

/** A card with the task and the version that are asked for; else the first task, which stays beside it whatever becomes of it, and the version that is about. */
function OpenCard({ card, place, back }) {
  const { tasks, versions } = card;
  const first = useRef(tasks[0]?.name);
  const task = tasks.find(({ name }) => name === place.task) ?? tasks.find(({ name }) => name === first.current) ?? tasks[0] ?? null;
  const version = versions.find(({ id }) => id === place.version) ?? versionAbout(task, card) ?? versions.find(isOnSite) ?? versions[0] ?? null;
  return <CardPage card={card} task={task} version={version} back={back} />;
}

/**
 * Coming back to the board or the gallery, one is where one was: as far down, and the keyboard on the card that was open. A card begins at its top.
 * Returns the list one was on last: { is, address }
 */
function useReturn(place, card, isKnown) {
  const { address } = place;
  const isList = place.is !== 'card';
  const list = useRef({ is: 'board', address: boardAt() });
  const tops = useRef(new Map());
  const opened = useRef(null);
  // What is chosen in a list, a column or all of it, leaves one where one is
  const here = isList ? `${place.is} ${place.page}` : card?.key;

  useEffect(() => {
    // The browser would do it before the cards are drawn
    window.history.scrollRestoration = 'manual';
  }, []);
  useLayoutEffect(() => {
    if (isList) list.current = { is: place.is, address };
    else opened.current = place;
  }, [address]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!isKnown || !here) return undefined;
    window.scrollTo({ top: isList ? (tops.current.get(here) ?? 0) : 0, behavior: 'instant' });
    if (document.activeElement === document.body) (isList ? opened.current && tileOf(opened.current) : document.querySelector('h1'))?.focus({ preventScroll: true });
    if (!isList) return undefined;
    const keep = () => tops.current.set(here, window.scrollY);
    window.addEventListener('scroll', keep, { passive: true });
    return () => window.removeEventListener('scroll', keep);
  }, [here, isKnown]); // eslint-disable-line react-hooks/exhaustive-deps
  return list.current;
}
