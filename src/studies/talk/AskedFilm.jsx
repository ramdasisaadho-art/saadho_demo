import { useEffect } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { langOf, metaOf } from '#lib/talks/tell.js';
import './asked-film.css';

/**
 * The talk that answers a question: its film, which plays here, and the way to its page.
 * isOpen: it can be seen; a film that is folded away is taken from its player
 */
export function AskedFilm({ asked: { talk, question, href }, isOpen }) {
  const { words } = useTalksContext();
  const { film, ...place } = useTalkFilm(talk);
  const { stop } = film;
  useEffect(() => {
    if (!isOpen) stop();
  }, [isOpen, stop]);
  return (
    <div className="asked-film">
      <Film film={film} {...place} />
      <a className="asked-film__words" href={href}>
        {question !== talk.title && <span className="asked-film__title t-statement-s" lang={langOf(talk.title)}>{talk.title}</span>}
        <span className="asked-film__line t-meta">
          {metaOf(talk, words.list)}
          <span className="asked-film__open">
            {words.card.open} <ArrowIcon />
            {question === talk.title && <span className="visually-hidden">: {talk.title}</span>}
          </span>
        </span>
      </a>
    </div>
  );
}
