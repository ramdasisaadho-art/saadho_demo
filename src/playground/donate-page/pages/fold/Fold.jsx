import { useId, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { comesUp } from '#lib/motion.js';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { FoldForm } from './FoldForm.jsx';
import { FoldFires } from './FoldFires.jsx';
import { FoldHero } from './FoldHero.jsx';
import { FoldNitya } from './FoldNitya.jsx';
import { FoldPower } from './FoldPower.jsx';
import { FoldPrayer } from './FoldPrayer.jsx';
import { FoldStreams } from './FoldStreams.jsx';
import { FoldWinter } from './FoldWinter.jsx';
import { useFoldSlides } from './useFoldSlides.js';
import './fold.css';

export const theme = 'dusk';

/**
 * The folded letter: the form is a sheet of paper lying beside the photographs, folded in three. It opens where it lies, and when one has given it
 * folds itself and is sealed.
 * words, giving: ../../README.md
 */
export default function Fold({ words, giving }) {
  const id = useId();
  const gift = useGift(giving);
  const slides = useFoldSlides(words.hero.slides, gift);
  const refs = { letter: useRef(null), head: useRef(null), choice: useRef(null), button: useRef(null) };
  const last = useRef(null);
  const sheet = useRef(null);
  // What the form was opened from: 'letter', 'bar' or 'page'; null while it is closed
  const [opened, setOpened] = useState(null);
  const from = useRef(null);
  const barPressed = useRef(null);

  function open(where, button, e, more) {
    from.current = where;
    sheet.current.open({ button, touch: e?.nativeEvent.pointerType === 'touch', ...more });
  }
  const openLetter = (e) => open('letter', refs.button.current, e, { from: refs.letter.current, corner: 0 });
  // A button of the page brings its own gift
  const press = (button, e) => {
    flushSync(() => slides.start(button.gift));
    open('page', e.currentTarget, e);
  };
  const pressBar = (button) => {
    flushSync(() => slides.start(button.gift));
    open('bar', barPressed.current.button, barPressed.current.e);
  };

  return (
    <main className="fold">
      <div className="page-part">
        <FoldHero id={id} words={words} gift={gift} slides={slides} onOpen={openLetter} isOpen={opened !== null} refs={refs} />
      </div>
      <div className="page-part">
        <FoldPower words={words.dana} />
      </div>
      <div className="page-part">
        <FoldStreams words={words.streams} />
      </div>
      {words.winter && (
        <div className="page-part">
          <FoldWinter words={words.winter} onGift={press} />
        </div>
      )}
      <div className="page-part">
        <FoldNitya words={words.nitya} onGift={press} />
      </div>
      <div className="page-part">
        <FoldFires words={words.fires} />
      </div>
      <div className="page-part">
        <FoldPrayer words={words.prayer} onGift={press} buttonRef={last} />
      </div>
      {/* The bar says what was pressed, and not on what: that is taken down here. While the form that came out of it is open it stays, to be gone back into */}
      <div onClickCapture={(e) => (barPressed.current = { button: e.target.closest('button'), e })}>
        <DanaBar bar={words.bar} onGift={pressBar} after={refs.button} last={last} open={opened !== null && opened !== 'bar'} />
      </div>
      {createPortal(
        <FoldForm
          words={words}
          giving={giving}
          gift={gift}
          slides={slides}
          refs={refs}
          controllerRef={sheet}
          onStateChange={(state) => setOpened(state === 'opening' || state === 'open' ? from.current : null)}
          // The words go back to the letter with the paper; after the thanks it comes back empty, and they come up on it
          onClosed={(isAfterThanks) => {
            if (isAfterThanks && from.current === 'letter') [refs.head, refs.choice, refs.button].forEach((ref) => ref.current && comesUp(ref.current));
          }}
        />,
        document.body,
      )}
    </main>
  );
}
