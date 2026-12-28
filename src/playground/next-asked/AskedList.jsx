import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { AskedFilm } from '#studies/talk/AskedFilm.jsx';
import { useAsked } from '#studies/talk/useAsked.js';
import './asked-list.css';
import './asked-flames.css';
import './asked-paper.css';

/** What is different in each look: the type of the question, and the sign beside it. */
const LOOKS = {
  // The one that is pressed has its flame lit, and the one before folds, and its flame goes low
  flames: { type: 't-heading', before: <Ornament name="flame" className="asked-flames__flame" /> },
  // Each a leaf of paper, folded to its question
  paper: { type: 't-statement-s', after: <PenIcon name="down" /> },
};

/**
 * What leads on is a question someone brought; pressed, its film unfolds under it, and the one before folds.
 * look: flames | paper (asked-flames.css, asked-paper.css);  asked: [{ talk, question, href }]
 */
export function AskedList({ look, asked }) {
  const { open, partsOf } = useAsked();
  const { type, before, after } = LOOKS[look];
  return (
    <ul className={cx('asked-list', `asked-${look}`)}>
      {asked.map((one, i) => {
        const { button, paper } = partsOf(i);
        return (
          <li key={one.talk.id} className={cx('asked-list__one', open === i && 'is-open')}>
            <h3 className={cx('asked-list__question', type)} lang={langOf(one.question)}>
              <button {...button}>
                {before}
                {one.question}
                {after}
              </button>
            </h3>
            <div className="asked-list__paper" {...paper}>
              <div className="asked-list__in">
                <AskedFilm asked={one} isOpen={open === i} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
