import { useEffect, useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { CardBegins } from './CardBegins.jsx';
import { CardBeneath } from './CardBeneath.jsx';
import { CardLight } from './CardLight.jsx';
import { CardNamed } from './CardNamed.jsx';
import { CardWakes } from './CardWakes.jsx';
import { FaceList } from './FaceList.jsx';
import { CONTEXT, NEWEST, TALKS } from './talks.js';

const among = (Card) => (props) => <FaceList Card={Card} {...props} />;

/** As it is on the page now, to compare with: opened as a visitor would. */
function Today({ isOpen = false }) {
  const list = useRef(null);
  useEffect(() => {
    const card = list.current.querySelectorAll('.card-details')[1];
    if (card.classList.contains('is-open') !== isOpen) card.querySelector('.card-details__turn').click();
  }, [isOpen]);
  return (
    <TalksContext.Provider value={CONTEXT}>
      <div className="container face-page" ref={list}>
        <CardsDetails talks={[NEWEST, ...TALKS]} lead />
      </div>
    </TalksContext.Provider>
  );
}

export default {
  title: 'The closed card',
  about: 'Five ways a talk’s card stands in the list before it is opened, and what makes one curious.',
  group: 'A talk’s card',
  tile: { ends: '.face-list > :nth-child(1)' },
  on: ['paper'],
  states: { closed: {}, near: { as: 'hover' }, open: { isOpen: true }, playing: { plays: true }, 'half watched': { half: true } },
  ways: [['closed', 'open'], ['open', 'closed']],
  wide: 'page',
  versions: {
    begins: among(CardBegins),
    beneath: among(CardBeneath),
    light: among(CardLight),
    named: among(CardNamed),
    wakes: among(CardWakes),
    today: Today,
  },
};
