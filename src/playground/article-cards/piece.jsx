import { ArticlesCards } from '#studies/articles/ArticlesCards.jsx';
import { useArticles } from '../tools/shared/useArticles.js';

/** As content/pages/articles.mdx has them. */
const WORDS = { minutes: 'min', from: 'First published in' };

/** All the articles in the grid of their page, without the page's head. Card: another card than the grid's own */
function All({ Card }) {
  const articles = useArticles();
  return articles && <ArticlesCards id="articles" articles={articles} words={WORDS} Card={Card} />;
}

const by = (Card) => () => <All Card={Card} />;

export default {
  part: ['articles/cards'],
  tab: 'Cards to scroll through',
  names: {
    grid: 'A large first one, then three in a row',
  },
  notes: {
    grid: 'The newest article is large, its words beside its photo; the others stand under it in even rows. Scroll, and each row rises a little as it comes.',
  },
  uses: { grid: '/study/articles?articles=cards' },
  on: ['paper'],
  tile: { width: 1130, height: 736 },
  wide: 'page',
  screen: true,
  versions: {
    grid: by(),
  },
};
