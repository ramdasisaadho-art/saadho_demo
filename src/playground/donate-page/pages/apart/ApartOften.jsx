import { BrushLine } from '#components/icons/BrushLine.jsx';
import './apart-often.css';

/** "Monthly Offering (Nitya Dāna)": what stands in brackets is said where that gift is told of (ApartAbout.jsx). */
const short = (says) => says.split(' (')[0];

/**
 * Once, or every month: two quiet words on one line over the button, so one sees at once that money is given here. The brush's line is under the one that is meant.
 * ways: { once, monthly }, how each is called;  isMonthly: which is meant;  onChoose(isMonthly)
 */
export function ApartOften({ ways, isMonthly, onChoose }) {
  return (
    <div className="apart-often">
      {[[ways.once, false], [ways.monthly, true]].map(([says, every]) => (
        <button key={says} type="button" className="apart-often__way t-body-s" aria-pressed={every === isMonthly} onClick={() => onChoose(every)}>
          <span className="apart-often__word">{short(says)}<BrushLine /></span>
        </button>
      ))}
    </div>
  );
}
