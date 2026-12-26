import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { langOf, metaOf, say, timeOf } from '#lib/talks/tell.js';
import './first-film.css';

/** The first film larger, over two thirds of the row, and in the third its sentence and its subjects. All of it is seen, so nothing opens. */
export function FirstWide({ talk, goOn }) {
  const { words } = useTalksContext();
  const { film, ...place } = useTalkFilm(talk);
  const { summary, questions = [] } = talk;
  const said = summary ?? questions[0];
  return (
    <article className={cx('first-film', 'first-film--wide')}>
      <div className="first-film__film">
        <Film film={film} {...place} {...goOn} soon />
      </div>
      <div className="first-film__words">
        <p className="first-film__meta t-meta">{words.card.newest} · {metaOf(talk, words.list)}</p>
        <h2 className="first-film__title t-heading"><a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>{talk.title}</a></h2>
        <p className="first-film__said t-body-s" lang={langOf(said)}>{said}</p>
        <TalkSubjects talk={talk} />
        <TalkOnward talk={talk} label={goOn ? say(words.talk.goOnFrom, { time: timeOf(goOn.from) }) : words.card.open} second />
      </div>
    </article>
  );
}
