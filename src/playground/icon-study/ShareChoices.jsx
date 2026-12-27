import { StudyMark } from './StudyMark.jsx';
import { marks, shares } from '#studies/icons/marks.js';
import { brush } from './useIconChoices.js';
import './share-choices.css';

export function ShareChoices({ share, chooseShare }) {
  return (
    <section className="share-choices" aria-label="Five Brush versions of Share">
      <div className="share-choices__row share-choices__labels t-meta" aria-hidden="true">
        <span>Drawing</span>
        <span>Detail</span>
        <span>16 px</span>
        <span>18 px</span>
      </div>
      {Object.entries(shares).map(([id, { title }]) => (
        <button
          key={id}
          className="share-choices__row t-body-s"
          aria-label={title}
          aria-pressed={share === id}
          onClick={() => chooseShare(id)}
        >
          <span>{title}</span>
          <StudyMark name="share" share={id} column={brush} size="var(--share-large)" />
          <StudyMark name="share" share={id} column={brush} size="16px" />
          <span className="share-choices__label">
            <StudyMark name="share" share={id} column={brush} /> Share
          </span>
        </button>
      ))}
      <h2 className="share-choices__title t-label">The Brush set</h2>
      <div className="share-choices__set">
        {Object.keys(marks).map((name) => (
          <span key={name} title={marks[name].name} data-selected={name === 'share' || undefined}>
            <StudyMark name={name} column={brush} share={share} size="var(--share-small)" />
          </span>
        ))}
      </div>
    </section>
  );
}
