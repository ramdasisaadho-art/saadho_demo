import { useEffect, useRef } from 'react';
import { QuoteSaffron } from '#components/QuotePainting.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { prefersReducedMotion } from '#lib/motion.js';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { Flow, Home, Prasad, Voice, Warmth } from './Causes.jsx';
import { Fires } from './Fires.jsx';
import { Giver } from './Giver.jsx';
import { Giving } from './Giving.jsx';
import { Opening } from './Opening.jsx';
import { Received } from './Received.jsx';
import './across.css';

export const theme = 'dusk';

/** Which of the amounts is chosen before one chooses: a sum has to stand there to cross over. */
const AT_FIRST = 1;

/**
 * The word that crosses over. In each part one very large word begins on the paper and goes over into a photograph, as a gift goes from one to another;
 * in the giving it is the amount, and at the end the whole word is received.
 */
export default function Across({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, bar, form, extra } = words;
  const gift = useGift(giving);
  const firstButton = useRef(null);
  const place = useRef(null);
  const slides = Object.fromEntries(hero.slides.map((slide) => [slide.key, slide]));
  const isDone = gift.isDone;

  const { pick, amounts, own, picked } = gift;
  useEffect(() => {
    if (!isDone && picked === null && own === '') pick(amounts[AT_FIRST]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gift.tab, isDone]);

  const comeTo = () => place.current.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  const onGift = (button) => {
    gift.start(button.gift);
    comeTo();
  };
  // The thanks, and the empty form after them, are seen from their head
  const wasDone = useRef(isDone);
  useEffect(() => {
    if (wasDone.current !== isDone) comeTo();
    wasDone.current = isDone;
  }, [isDone]);

  // The photographs by turns from the right and the left, whatever parts there are
  let side = 'left';
  const next = () => (side = side === 'left' ? 'right' : 'left');
  next();
  return (
    <>
      <main className="across">
        <Opening words={words} onGift={onGift} buttonRef={firstButton} />
        {winter && <Warmth winter={winter} slide={slides.winter} side={next()} onGift={onGift} />}
        <Prasad slide={slides.annadanam} text={extra.annadanam} side={next()} onGift={onGift} />
        <Giver dana={dana} side={next()} />
        <section className="across-streams" aria-labelledby={headingId('streams')}>
          <div className="container">
            <SectionHead id="streams" align="center" eyebrow={streams.eyebrow} title={streams.heading} intro={streams.intro} />
          </div>
          <Voice group={streams.groups[0]} side={next()} />
          <Home group={streams.groups[1]} slide={slides.ashram} side={next()} onGift={onGift} />
        </section>
        <Flow nitya={nitya} side={next()} onGift={onGift} />
        <div className="container across__ganga">
          <QuoteSaffron size="t-title" name={nitya.quote.name}><p>{nitya.quote.text}</p></QuoteSaffron>
        </div>
        <Fires fires={fires} />
        <div className="across__giving" ref={place}>
          {isDone ? <Received form={form} gift={gift} /> : <Giving words={words} gift={gift} />}
        </div>
      </main>
      <DanaBar bar={bar} onGift={onGift} after={firstButton} last={place} />
    </>
  );
}
