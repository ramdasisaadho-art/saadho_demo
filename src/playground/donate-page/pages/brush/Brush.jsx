import { BrushGiver } from './BrushGiver.jsx';
import { BrushHero } from './BrushHero.jsx';
import './brush.css';

export const theme = 'dusk';

/**
 * "One brushstroke gives its paint away", for the first screen and the section after it: a stroke of clay carries the page's name and runs dry over the
 * foot of a photograph; the same brush then goes over the four gifts of giving, and has nothing left at the last.
 */
export default function Brush({ words, giving }) {
  return (
    <main className="brush-page">
      <div className="page-part">
        <BrushHero hero={words.hero} button={words.bar.button} amountsLabel={words.form.amount.label} giving={giving} />
      </div>
      <div className="page-part">
        <BrushGiver {...words.dana} />
      </div>
    </main>
  );
}
