import { Now } from '../tools/shared/article-end/Now.jsx';
import { UnderText } from '../tools/shared/article-end/UnderText.jsx';
import { InkEnd } from './InkEnd.jsx';
import { sun } from './paintings.js';

const Sun = (given) => <InkEnd {...given} name="sun" painting={sun} />;

const under = (End) => ({ slug, isHere }) => <UnderText End={End} slug={slug} isHere={isHere} />;

export default {
  part: ['articles/end'],
  tab: 'A painted sun',
  about: 'The last words of an article in one painted thing, by a brush that has little ink on it.',
  names: {
    now: 'As it is on the site',
    sun: 'A pale sun, painted in one turn',
  },
  notes: {
    now: 'The page as it is today, to compare with: the blessing, a short stroke and the name.',
    sun: 'A large brush goes round once and leaves a low, pale sun. The blessing and the name are in it. Watch it go round: it is full at first and thin where it closes.',
  },
  plays: ['before', 'english'],
  uses: { now: '/articles/profound-life-lessons-i-learnt-from-the-ocean' },
  on: ['paper'],
  wide: 'page',
  tile: { state: 'english', width: 1130 },
  states: {
    english: { slug: 'profound-life-lessons-i-learnt-from-the-ocean' },
    hindi: { slug: 'taming-the-monkey-mind-hindi' },
    before: { slug: 'profound-life-lessons-i-learnt-from-the-ocean', isHere: false },
  },
  ways: [['before', 'english']],
  versions: {
    now: under(Now),
    sun: under(Sun),
  },
};
