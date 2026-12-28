import { ArticlesGrid } from '#sections/Articles/ArticlesGrid.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { useArticles } from '../tools/shared/useArticles.js';

/** As content/site/articles.yaml has them. */
const WORDS = { minutes: 'min', inShort: 'In short', close: 'Close' };

/** All the articles in the grid of their page, without the page's head. */
function All() {
  const articles = useArticles();
  return articles && (
    <Section id="articles" column={false}>
      <ArticlesGrid articles={articles} words={WORDS} />
    </Section>
  );
}

export default {
  part: ['articles/cards'],
  tab: 'Cards to scroll through',
  names: {
    grid: 'A large first one, then three in a row',
  },
  notes: {
    grid: 'The newest article is large, its words beside its photo; the others stand under it in even rows. Scroll, and each row rises a little as it comes. Press “In short” on the large one: its photo draws aside.',
  },
  uses: { grid: '/articles' },
  on: ['paper'],
  tile: { width: 1130, height: 736 },
  wide: 'page',
  screen: true,
  versions: {
    grid: () => <All />,
  },
};
