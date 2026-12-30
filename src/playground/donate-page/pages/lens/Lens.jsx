import { LensOpening } from './LensOpening.jsx';
import { LensSaying } from './LensSaying.jsx';
import './lens.css';

export const theme = 'dusk';

/**
 * The top of the page: a photograph in which something passes from hand to hand, and a lens. First the one who receives is sharp; as one scrolls the sharpness
 * goes over the gift to the one who gives, and the few words change sides with it, always to where the photograph is soft. Each thing one can give to has its own
 * photograph, and one comes to it through the same lens. Only the first screen and the section after it.
 */
export default function Lens({ words, giving }) {
  return (
    <main className="lens">
      <LensOpening hero={words.hero} offer={words.bar.button} giving={giving} dana={words.dana} />
      <LensSaying dana={words.dana} />
    </main>
  );
}
