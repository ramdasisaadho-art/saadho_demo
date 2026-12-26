import { PenIcon } from '#components/icons/PenIcon.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import './list-to-finds.css';

const LIST = [
  ['the-mask-has-become-your-identity', 'The Mask Has Become Your Identity'],
  ['kali-maa-ki-tasveer-ghar-mein', 'क्या घर में काली माँ की तस्वीर रख सकते हैं?'],
  ['spiritual-path-making-job-feel-heavier', 'Why Your Spiritual Path Is Making Your Job Feel Heavier'],
  ['live-sunday-satsang-87', 'Live Sunday Satsang'],
];
const FINDS = [LIST[1], LIST[3], LIST[0], LIST[2]];

const Films = ({ films, className }) => (
  <ul className={className}>
    {films.map(([id, title], i) => (
      <li key={id} style={{ '--row': Math.floor(i / 2) }}>
        <TalkStill talk={{ id }} soon />
        <span className="t-statement-s">{title}</span>
      </li>
    ))}
  </ul>
);

/**
 * A page of films under the header, and what a search finds in its place, three ways. `downward` is the one the talks
 * have (src/sections/Talks/ListOrFound.jsx, useFindsPlace.js); this is the drawing it was chosen by.
 */
const drawn = (way) => ({ go, finds }) => (
  <div className="list-to-finds" data-way={way} data-finds={finds || undefined}>
    <button type="button" className="list-to-finds__bar t-body-s" onClick={() => go(finds ? 'list' : 'finds')}>
      <PenIcon name="search" /> {finds ? 'bhakti' : ''}
    </button>
    <div className="list-to-finds__place">
      <Films films={LIST} className="list-to-finds__films list-to-finds__films--list" />
      <div className="list-to-finds__sheet">
        <p className="list-to-finds__count t-body-s">77 talks</p>
        <Films films={FINDS} className="list-to-finds__films list-to-finds__films--found" />
      </div>
    </div>
  </div>
);

export default {
  title: 'From the list to what is found',
  about: 'What a search finds takes the place of the films one was looking at, without the page being seen to travel.',
  group: 'Search results',
  uses: { downward: '/talks' },
  on: ['paper'],
  states: { list: {}, finds: { finds: true } },
  ways: [['list', 'finds'], ['finds', 'list']],
  wide: true,
  versions: { light: drawn('light'), downward: drawn('downward'), sheet: drawn('sheet') },
};
