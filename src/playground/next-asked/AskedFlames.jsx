import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { AskedFilm } from '#studies/talk/AskedFilm.jsx';
import { useAsked } from '#studies/talk/useAsked.js';
import './asked-flames.css';

/**
 * What leads on is a question someone brought. The one that is pressed has its flame lit, and its film unfolds under
 * it; the one before folds, and its flame goes low.
 * asked: [{ talk, question, href }]
 */
export function AskedFlames({ asked }) {
  const { open, partsOf } = useAsked();
  return (
    <ul className="asked-flames">
      {asked.map((one, i) => {
        const { button, paper } = partsOf(i);
        return (
          <li key={one.talk.id} className={cx('asked-flames__one', open === i && 'is-open')}>
            <h3 className="asked-flames__question t-heading" lang={langOf(one.question)}>
              <button {...button}>
                <Ornament name="flame" className="asked-flames__flame" />
                {one.question}
              </button>
            </h3>
            <div className="asked-flames__paper" {...paper}>
              <div className="asked-flames__in">
                <AskedFilm asked={one} isOpen={open === i} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
