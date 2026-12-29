import { useRef, useState } from 'react';
import { DanaBar } from '../../given/DanaBar.jsx';
import { SankalpFires } from './SankalpFires.jsx';
import { SankalpHero } from './SankalpHero.jsx';
import { SankalpNitya } from './SankalpNitya.jsx';
import { SankalpPower } from './SankalpPower.jsx';
import { SankalpPrayer } from './SankalpPrayer.jsx';
import { SankalpSheet } from './SankalpSheet.jsx';
import { SankalpStreams } from './SankalpStreams.jsx';
import { SankalpWinter } from './SankalpWinter.jsx';
import { Sentence } from './Sentence.jsx';
import { useSankalp } from './useSankalp.js';
import './sankalp.css';

export const theme = 'dusk';

/**
 * The Donate page as one sentence: "I offer ₹2,500 for Saadho Winter Seva." One completes it in the first screen, and a letter follows it on a
 * sheet of paper. The sentence is there again where the page asks for a gift, and says what the button under it gives.
 */
export default function Sankalp({ words, giving }) {
  const { dana, streams, winter, nitya, fires, prayer, bar, form } = words;
  const gift = useSankalp({ words, giving });
  const open = useRef(null);
  const first = useRef(null);
  const last = useRef(null);
  const barButton = useRef(null);
  const [isOpen, setOpen] = useState(false);

  const give = (e, { gift: to, label }) => open.current(e, { gift: to, label });
  // The page's general buttons don't take away what one has chosen by hand
  const mine = (button) => (gift.isOwn ? { ...button, gift: undefined } : button);

  /** The sentence of a button further down: a press on a word opens the form with its choices in place. */
  const sentenceOf = ({ gift: to }, wish) => {
    const now = to ? { monthly: to.monthly, cause: giving.causes.find(({ key }) => key === to.cause), amount: gift.amountOn(to.monthly) } : gift.summary;
    return (
      <Sentence
        className="sankalp__sentence t-title-s"
        form={form}
        monthly={now.monthly}
        cause={now.cause}
        amount={now.amount}
        months={gift.months}
        wish={wish}
        onAsk={(asking, el) => open.current(el, { gift: to, asking })}
      />
    );
  };

  return (
    <main className="sankalp">
      <div className="page-part">
        <SankalpHero words={words} sanskrit={dana.sanskrit} giving={giving} gift={gift} buttonRef={first} onGive={(e, label) => give(e, { label })} />
      </div>
      <div className="page-part"><SankalpPower words={dana} /></div>
      <div className="page-part"><SankalpStreams words={streams} /></div>
      {winter && <div className="page-part"><SankalpWinter words={winter} onGive={give} /></div>}
      <div className="page-part"><SankalpNitya words={nitya} sentence={sentenceOf(nitya.button)} onGive={give} /></div>
      <div className="page-part"><SankalpFires words={fires} /></div>
      <div className="page-part">
        <SankalpPrayer words={prayer} sentence={sentenceOf(mine(prayer.button), true)} buttonRef={last} onGive={(e, button) => give(e, mine(button))} />
      </div>
      {/* The bar tells what was pressed, and not where: the sheet opens out of that */}
      <div onClickCapture={(e) => { barButton.current = e.target.closest('button'); }}>
        <DanaBar bar={bar} after={first} last={last} open={isOpen} onGift={(button) => give(barButton.current, mine(button))} />
      </div>
      <SankalpSheet id="sankalp-form" words={words} giving={giving} gift={gift} open={open} onOpenChange={setOpen} />
    </main>
  );
}
