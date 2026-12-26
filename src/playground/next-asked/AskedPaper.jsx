import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { AskedFilm } from '#studies/talk/AskedFilm.jsx';
import { useAsked } from '#studies/talk/useAsked.js';
import './asked-paper.css';

/** The questions as leaves of paper, each folded to its question; pressed, it unfolds to its film. As AskedFlames. */
export function AskedPaper({ asked }) {
  const { open, partsOf } = useAsked();
  return (
    <ul className="asked-paper">
      {asked.map((one, i) => {
        const { button, paper } = partsOf(i);
        return (
          <li key={one.talk.id} className={cx('asked-paper__leaf', open === i && 'is-open')}>
            <h3 className="asked-paper__question t-statement-s" lang={langOf(one.question)}>
              <button {...button}>
                {one.question}
                <PenIcon name="down" />
              </button>
            </h3>
            <div className="asked-paper__paper" {...paper}>
              <div className="asked-paper__in">
                <AskedFilm asked={one} isOpen={open === i} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
