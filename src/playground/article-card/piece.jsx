import { CardBeside } from './CardBeside.jsx';
import { CardLikeVideo } from './CardLikeVideo.jsx';
import { CardMiddle } from './CardMiddle.jsx';
import { CardSand } from './CardSand.jsx';
import { CardSheet } from './CardSheet.jsx';
import { CardTall } from './CardTall.jsx';
import { CardTinted } from './CardTinted.jsx';
import { CardTitleFirst } from './CardTitleFirst.jsx';
import { ThreeCards } from './ThreeCards.jsx';

const on = (Card, how) => ({ isAway }) => <ThreeCards Card={Card} isAway={isAway} {...how} />;

export default {
  part: ['articles/card'],
  tab: 'The card',
  names: {
    sheet: 'On light paper, with a foot',
    tall: 'Tall photo, large title',
    sand: 'Photo set into sand',
    middle: 'Everything in the middle',
    beside: 'Photo beside the words',
    video: 'Like the videos',
    first: 'Title first, photo under it',
    tinted: 'In the colour of its photo',
  },
  notes: {
    sheet: 'The card one knows, with room in it: subject, title, one thought from the article, and under a brush line the day and an arrow. It is lifted a little as the pointer comes.',
    tall: 'The photo does most of it: upright and large, with only a title and the day under it, right on the page. The brush draws a line under the title as the pointer comes.',
    sand: 'A flat card without a shadow. The photo lies in it with a little sand all round, and the subject stands on the photo. The sand grows deeper as the pointer comes.',
    middle: 'A square photo, and everything under it stands in the middle: the subject in small capitals, a large title, the day. The title turns clay as the pointer comes.',
    beside: 'A low card, two in a row. Look at it on the phone: three articles fit on one screen there, where the others show one.',
    video: 'A sister of the cards on the Talks page: a wide photo with the day and minutes in its corner, a title, and two lines that fade into “Read on”. Two in a row, as the videos stand.',
    first: 'One reads first and sees the photo after. The photos stand on one line at the foot, however long the titles are, and a round arrow on each says that it opens.',
    tinted: 'The paper of each card takes its colour from its photo: sand from the lamplight, green from the garden. The colour grows deeper as the pointer comes.',
  },
  plays: ['still to come', 'as it is'],
  on: ['paper'],
  wide: true,
  tile: { width: 1130 },
  states: {
    'as it is': {},
    near: { as: 'hover' },
    pressed: { as: 'hover active' },
    'by keyboard': { as: 'focus-visible' },
    'still to come': { isAway: true },
  },
  ways: [['still to come', 'as it is']],
  versions: {
    sheet: on(CardSheet),
    tall: on(CardTall, { isBare: true }),
    sand: on(CardSand),
    middle: on(CardMiddle),
    beside: on(CardBeside, { columns: 2 }),
    video: on(CardLikeVideo, { columns: 2, isBare: true }),
    first: on(CardTitleFirst),
    tinted: on(CardTinted),
  },
};
