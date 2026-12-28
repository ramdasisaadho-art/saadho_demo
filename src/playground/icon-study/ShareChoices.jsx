import { ICON_SET } from '#components/icons/iconSet.js';
import { artOf } from '#components/icons/strokes.js';
import { QuestionMark as Mark } from './QuestionMark.jsx';
import { shares } from './shareMarks.js';
import { useDrawing } from './useDrawing.js';
import './share-choices.css';

/** Those of the brush that stand near it. */
const BESIDE = ['forward', 'step', 'down', 'search', 'narrow', 'close', 'save', 'share', 'link', 'tick', 'again', 'exit'];

export function ShareChoices() {
  const [share, choose] = useDrawing('share', shares, 'bowl');
  return (
    <section className="share-choices" aria-label="Five Brush versions of Share">
      <div className="share-choices__row share-choices__labels t-meta" aria-hidden="true">
        <span>Drawing</span>
        <span>Detail</span>
        <span>16 px</span>
        <span>18 px</span>
      </div>
      {Object.entries(shares).map(([id, drawing]) => (
        <button key={id} className="share-choices__row t-body-s" aria-label={drawing.title} aria-pressed={share === id} onClick={() => choose(id)}>
          <span>{drawing.title}</span>
          <Mark mark={drawing} size={54} />
          <Mark mark={drawing} size={16} />
          <span className="share-choices__label"><Mark mark={drawing} size={18} /> Share</span>
        </button>
      ))}
      <h2 className="share-choices__title t-label">The Brush set</h2>
      <div className="share-choices__set">
        {BESIDE.map((name) => (
          <span key={name} data-selected={name === 'share' || undefined}>
            <Mark mark={name === 'share' ? shares[share] : { art: artOf(ICON_SET[name]) }} size={28} />
          </span>
        ))}
      </div>
    </section>
  );
}
