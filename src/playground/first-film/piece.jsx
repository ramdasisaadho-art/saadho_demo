import { parse } from 'yaml';
import taxonomy from '/content/site/taxonomy.yaml?raw';
import talks from '/content/site/talks.yaml?raw';
import { TalksContext } from '#components/talks/TalksContext.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { FILMS } from './films.js';
import { FirstQuestion } from './FirstQuestion.jsx';
import { FirstWide } from './FirstWide.jsx';

const words = parse(talks);
const NAMES = Object.fromEntries(Object.values(parse(taxonomy)).flat().map(({ key, name }) => [key, name]));
// Nothing that this device remembers of the films is read or written here
const context = {
  words,
  features: { ...words.features, resume: false },
  subject: (key) => ({ key, name: NAMES[key] ?? key, link: { href: `/talks/on/${key}` } }),
};

/** As it stands on the talks' page, at the page's own width. */
const onPage = (First) => ({ film, goOn }) => (
  <TalksContext.Provider value={context}>
    <div className="container" style={{ paddingBlock: '20px 28px' }}>
      <First key={film.id} talk={film} goOn={goOn} />
    </div>
  </TalksContext.Provider>
);

export default {
  title: 'The newest film, large',
  about: 'The newest film, first and large on the talks’ page: how much it says of itself. “sentence” is the one the page has.',
  group: 'Cards',
  uses: { sentence: '/talks' },
  on: ['paper'],
  states: {
    'the newest': { film: FILMS.newest },
    'left part way': { film: FILMS.newest, goOn: { from: 564, done: 77 } },
    'in Hindi': { film: FILMS.hindi },
    'a long title': { film: FILMS.longTitle },
    'no questions': { film: FILMS.noQuestions },
    'a long summary': { film: FILMS.longSummary },
    'no summary': { film: FILMS.noSummary },
    'a long question': { film: FILMS.longQuestion },
  },
  wide: 'page',
  versions: {
    sentence: onPage(({ talk, goOn }) => <CardsDetails talks={[talk]} lead goOn={goOn} />),
    question: onPage(FirstQuestion),
    wide: onPage(FirstWide),
  },
};
