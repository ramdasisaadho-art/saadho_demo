import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkQuestion } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { langOf, metaOf, say, timeOf } from '#lib/talks/tell.js';
import './first-film.css';

/** The first film by what is asked in it: the shortest of its questions by a flame, and the way to all of them. */
export function FirstQuestion({ talk, goOn }) {
  const { words } = useTalksContext();
  const { film, ...place } = useTalkFilm(talk);
  const { questions = [], summary } = talk;
  const [asked] = [...questions].sort((a, b) => a.length - b.length);
  const all = questions.length > 1 ? say(words.card.openWithQuestions, { n: questions.length }) : words.card.open;
  return (
    <article className="first-film">
      <div className="first-film__film">
        <Film film={film} {...place} {...goOn} soon />
      </div>
      <div className="first-film__words">
        <h2 className="first-film__title t-heading"><a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>{talk.title}</a></h2>
        <p className="first-film__meta t-meta">{words.card.newest} · {metaOf(talk, words.list)}</p>
        <div className="first-film__asked">
          {asked ? <TalkQuestion question={asked} /> : <p className="t-body-s" lang={langOf(summary)}>{summary}</p>}
        </div>
        <TalkOnward talk={talk} label={goOn ? say(words.talk.goOnFrom, { time: timeOf(goOn.from) }) : all} second />
      </div>
    </article>
  );
}
