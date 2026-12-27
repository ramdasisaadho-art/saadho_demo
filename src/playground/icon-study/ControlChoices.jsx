import { Examples } from './Examples.jsx';
import { ShareChoices } from './ShareChoices.jsx';
import { StudyMark } from './StudyMark.jsx';
import { marks } from '#studies/icons/marks.js';
import { brushSet, columns, useIconChoices } from './useIconChoices.js';

export function ControlChoices({ night, comparingShare }) {
  const { chosen, focused, actual, share, choose, chooseShare, setActual } = useIconChoices();
  return (
    <div className="icon-study__layout">
      {comparingShare ? <ShareChoices share={share} chooseShare={chooseShare} /> : (
        <section aria-label="Compare icons" className="icon-study__sheet">
          <div className="icon-study__row icon-study__columns t-body-s">
            <div className="icon-study__start">
              <button className="icon-study__suggest t-meta" onClick={() => setActual(!actual)}>
                {actual ? 'Close up' : 'Site size'}
              </button>
              <div className="icon-study__mobile t-meta" aria-live="polite">
                {marks[focused].name}
                {marks[focused].reverse && <StudyMark name={focused} column={chosen[focused]} reverse size="36px" />}
                <StudyMark name={focused} column={chosen[focused]} share={share} size={marks[focused].reverse ? '36px' : '44px'} />
              </div>
            </div>
            {columns.map((title, i) => (
              <button
                key={title}
                className="icon-study__family"
                aria-pressed={Object.values(chosen).every((column) => column === i)}
                aria-label={`Use ${title} for all icons`}
                onClick={() => choose(i)}
              >
                {title}
              </button>
            ))}
          </div>
          {Object.entries(marks).map(([key, { name, width }]) => (
            <div key={key} className="icon-study__row" role="group" aria-label={name} data-focused={key === focused || undefined}>
              <div className="icon-study__label t-body-s">
                {name}
                <span className="icon-study__detail t-meta">{columns[chosen[key]]} · {width} px</span>
              </div>
              {columns.map((title, i) => (
                <button
                  key={title}
                  className="icon-study__cell"
                  aria-label={`${name}, ${title}`}
                  title={`${name} · ${title}`}
                  aria-pressed={chosen[key] === i}
                  onClick={() => choose(i, key)}
                >
                  <StudyMark name={key} column={i} share={share} size={actual ? undefined : 'var(--study-size)'} />
                </button>
              ))}
            </div>
          ))}
        </section>
      )}
      <Examples chosen={comparingShare ? brushSet : chosen} focused={comparingShare ? 'share' : focused} share={share} night={night} />
    </div>
  );
}
