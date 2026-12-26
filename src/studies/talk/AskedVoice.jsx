import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { AskedFilm } from './AskedFilm.jsx';
import { useAsked } from './useAsked.js';
import './asked-voice.css';

/**
 * What leads on is a question someone brought. The one that is pressed has its flame lit, and he answers: beside the
 * questions, in one window that turns to its film by light; where there is no room beside them, its film unfolds under it.
 * asked: [{ talk, question, href }]
 */
export function AskedVoice({ asked }) {
  const { open, partsOf } = useAsked({ folds: false });
  return (
    <div className="asked-voice">
      <ul className="asked-voice__all" style={{ '--count': asked.length }}>
        {asked.map((one, i) => {
          const { button, paper } = partsOf(i);
          return (
            <li key={one.talk.id} className={cx('asked-voice__one', open === i && 'is-open')} style={{ '--i': i }}>
              <h3 className="asked-voice__question t-heading" lang={langOf(one.question)}>
                <button {...button}>
                  <Ornament name="flame" className="asked-voice__flame" />
                  {one.question}
                </button>
              </h3>
              <div className="asked-voice__film" {...paper}>
                <div className="asked-voice__in" data-next>
                  <AskedFilm asked={one} isOpen={open === i} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
