import { TalksContext } from '#components/talks/TalksContext.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { CONTEXT } from '../tools/shared/talks.js';
import { FILMS } from './films.js';
import { FirstQuestion } from './FirstQuestion.jsx';
import { FirstWide } from './FirstWide.jsx';

/** As it stands on the talks' page, at the page's own width. */
const onPage = (First) => ({ film, goOn }) => (
  <TalksContext.Provider value={CONTEXT}>
    <div className="container" style={{ paddingBlock: '20px 28px' }}>
      <First key={film.id} talk={film} goOn={goOn} />
    </div>
  </TalksContext.Provider>
);

export default {
  part: ['talks/newest'],
  tab: 'What it says',
  names: { sentence: 'What was asked, and Read on', question: 'One question, large', wide: 'Larger video, summary, subjects' },
  notes: {
    sentence: 'What was asked in the talk stands beside the video, and “Read on” opens the rest there.',
    question: 'One short question, larger, and a way to all of them. It asks you something, and says nothing of the answer.',
    wide: 'The video takes two thirds of the row, and all that is told is there already: the sentence and the subjects. Nothing has to be opened.',
  },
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
