import { FocusGifts } from './FocusGifts.jsx';
import { FocusOpening } from './FocusOpening.jsx';
import './focus.css';

export const theme = 'dusk';

/**
 * The top of the page: one photograph of two people, and a lens. First he is sharp who receives; as one scrolls the sharpness goes over her hand to her who
 * gives, and the words change sides with it, always to where the photograph is soft. Then the paper, with what giving does. Few words at a time, everywhere.
 * Only the first screen and the section after it.
 */
export default function Focus({ words, giving }) {
  return (
    <main className="focus">
      <FocusOpening hero={words.hero} offer={words.bar.button} amountLabel={words.form.amount.label} giving={giving} dana={words.dana} />
      <FocusGifts dana={words.dana} />
    </main>
  );
}
