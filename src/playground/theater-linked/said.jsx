import { SaidNow } from '#components/talks/about/SaidNow.jsx';
import { pieceAt } from '#components/talks/read/piecesOf.js';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { wordInLine } from './line.jsx';
import './said.css';

/** While the video plays his words run under it, in the place of what is told of the talk, as on the talk's own page. For a hand they
    lead there too; the keyboard has the word over them. */
function Runs({ film, pieces, isOn, enter }) {
  const n = pieces ? pieceAt(pieces, (film.second ?? 0) + 0.2) : 0;
  const text = pieces?.[n].text;
  return (
    <button type="button" className="row-said" tabIndex={-1} aria-hidden="true" inert={!isOn} onClick={enter}>
      {text && <SaidNow said={{ name: String(n), text }} lang={langOf(text)} className="t-highlight" />}
    </button>
  );
}

/** The word stands in the open row's small line, and his own words come under it as he speaks. A closed row is as it was. */
export const said = {
  name: 'said',
  near: { open: '.in-line' },
  draw: (given) => {
    const { isOn, isOpen } = given;
    return {
      line: isOpen && wordInLine(given),
      told: (it) => (
        <div className={cx('row-told', isOn && 'is-on-film')}>
          <div className="row-told__it" inert={isOn}>
            {it}
          </div>
          <Runs {...given} />
        </div>
      ),
    };
  },
};
