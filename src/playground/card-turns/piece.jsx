import { useCallback, useEffect, useRef } from 'react';
import { TalksContext } from '#components/talks/TalksContext.js';
import { contextOf, talkNamed } from '../tools/shared/talks.js';
import { CardsAside } from './CardsAside.jsx';
import { CardsCentres } from './CardsCentres.jsx';
import { CardsDraws } from './CardsDraws.jsx';
import { CardsPushes } from './CardsPushes.jsx';
import { CardsWidens } from './CardsWidens.jsx';

/** As on the page, a film is gone on with where it was stopped */
const context = contextOf({ resume: true, href: (key) => `/talks?on=${key}` });

const KALI = 'kali-maa-ki-tasveer-ghar-mein';
const LONELY = 'why-is-the-west-so-lonely';
const POWER = 'power-of-attention-satsang-q-and-a';
const TALKS = ['the-mask-has-become-your-identity', KALI, 'spiritual-path-making-job-feel-heavier', 'live-sunday-satsang-87', LONELY, POWER, 'what-krishna-told-arjun', 'gurudev-sri-anish-at-stanford'];

// A summary is cut by its letters' own measure (useCutAt.js), so they are here first, as on a page of the site
await document.fonts.load(`1em ${getComputedStyle(document.documentElement).getPropertyValue('--font-sans')}`).catch(() => {});

/** No film is played here: YouTube's player is no part of this. */
const film = () => ({ on: false, play: () => {} });

/** The list among which the card opens, on a page's margins. first: ids of what stands over it; open: which is opened by the state */
const among = (Cards, first = TALKS.slice(0, 1)) =>
  function Among({ open, state, go }) {
    const root = useRef(null);
    const last = useRef(open);
    const main = open ?? last.current ?? KALI;
    const talks = [...first.filter((id) => id !== main), main, ...TALKS.filter((id) => id !== main && !first.includes(id))].map(talkNamed);

    // The state is come to as a visitor would, by the button: after React is done with what brought it
    useEffect(() => {
      const wanted = new Set([open].filter(Boolean));
      queueMicrotask(() => {
        for (const id of new Set([last.current, open].filter(Boolean))) {
          const button = root.current?.querySelector(`[data-talk="${id}"] [aria-expanded]`);
          if (button && (button.ariaExpanded === 'true') !== wanted.has(id)) button.click();
        }
        last.current = open;
      });
    }, [open]);

    const onTurn = useCallback((id, isOpen) => id === main && go(isOpen ? (state === 'closed' || state === 'near' ? 'open' : state) : 'closed'), [go, main, state]);
    return (
      <TalksContext.Provider value={context}>
        <div ref={root} className="container" style={{ paddingBlock: '32px 60vh' }}>
          <Cards talks={talks} opened={open ? [open] : []} onTurn={onTurn} film={film} />
        </div>
      </TalksContext.Provider>
    );
  };

export default {
  part: ['talks/card'],
  uses: {},
  tab: 'Opens, video moves',
  names: {
    aside: 'Video steps aside',
    draws: 'Video shrinks to the right',
    pushes: 'Video grows, words move over',
    widens: 'Video fills the whole row',
    centres: 'Video goes to the middle',
  },
  notes: {
    aside: 'The video and its title step to the left together, and all that is told comes in at the right. The video stays large.',
    draws: 'The video shrinks to the right, and the questions take the room it leaves. The title doesn’t move, so you never lose your place.',
    pushes: 'The video grows and pushes its words to the side; the questions come in a row under both.',
    widens: 'The video grows over the whole row, as large as when it plays. The strongest of the five, and it needs the most room: the words begin under it.',
    centres: 'The video goes to the middle and the words stand under it like a title page, one question at a time. The most solemn, and it leaves both sides empty.',
  },
  shows: '[data-talk="kali-maa-ki-tasveer-ghar-mein"]',
  tile: { state: 'open' },
  on: ['paper'],
  states: { closed: {}, near: { as: 'hover' }, open: { open: KALI }, 'nothing asked': { open: LONELY }, 'no summary': { open: POWER } },
  ways: [['closed', 'open'], ['open', 'closed']],
  wide: 'page',
  versions: {
    aside: among(CardsAside),
    draws: among(CardsDraws),
    pushes: among(CardsPushes),
    widens: among(CardsWidens, ['what-krishna-told-arjun', 'live-sunday-satsang-87']),
    centres: among(CardsCentres, ['the-mask-has-become-your-identity', 'what-krishna-told-arjun']),
  },
};
