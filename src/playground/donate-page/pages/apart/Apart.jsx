import { ApartDana } from './ApartDana.jsx';
import { ApartOpening } from './ApartOpening.jsx';
import './apart.css';

export const theme = 'dusk';

/**
 * The top of the Donate page: one photograph in two halves. The one who gives stands at one edge of the screen, the one who receives at the other,
 * and the words between them. As one scrolls the halves come together, and it is one picture; under it what giving does. words: README.md
 */
export default function Apart({ words: { hero, dana, bar, form } }) {
  return (
    <div className="apart">
      <ApartOpening hero={hero} give={bar.button} often={form.tabs} sutra={dana.sanskrit} />
      <ApartDana dana={dana} />
    </div>
  );
}
