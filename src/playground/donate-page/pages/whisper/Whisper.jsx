import { useEffect, useRef } from 'react';
import { Quote } from '#components/Quote.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { prefersReducedMotion } from '#lib/motion.js';
import { DanaBar } from '../../given/DanaBar.jsx';
import { useGift } from '../../given/useGift.js';
import { Fires } from '../across/Fires.jsx';
import { Annadanam, Ashram, Monthly } from './Crossed.jsx';
import { Giver } from './Giver.jsx';
import { Giving } from './Giving.jsx';
import { Opening } from './Opening.jsx';
import { Received } from './Received.jsx';
import { Teachings, Winter } from './Resting.jsx';
import './whisper.css';

export const theme = 'dusk';

/** Which of the amounts is chosen before one chooses: a sum has to stand there to cross over. */
const AT_FIRST = 1;

/**
 * The word that crosses over, told quietly. No word is added for it: it is the names of the parts themselves that begin on the paper and go over into a photograph, at the
 * size of any heading, once, and then rest. Between them stand parts where nothing crosses at all.
 */
export default function Whisper({ words, giving }) {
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

  return (
    <>
      <main className="whisper">
        <Opening words={words} onGift={onGift} buttonRef={firstButton} />
        {winter && <Winter winter={winter} slide={slides.winter} onGift={onGift} />}
        <Annadanam slide={slides.annadanam} text={extra.annadanam} side={winter ? 'right' : 'left'} onGift={onGift} />
        <Giver dana={dana} />
        <section className="whisper-streams" aria-labelledby={headingId('streams')}>
          <div className="container">
            <SectionHead id="streams" align="center" eyebrow={streams.eyebrow} title={streams.heading} intro={streams.intro} />
          </div>
          <Teachings group={streams.groups[0]} />
          <Ashram group={streams.groups[1]} slide={slides.ashram} onGift={onGift} />
        </section>
        <Monthly nitya={nitya} onGift={onGift} />
        <div className="container whisper__ganga">
          <Quote quote={nitya.quote.text} name={nitya.quote.name} size="l" align="center" marks />
        </div>
        <Fires fires={fires} />
        <div className="whisper__giving" ref={place}>
          {isDone ? <Received form={form} gift={gift} /> : <Giving words={words} gift={gift} />}
        </div>
      </main>
      <DanaBar bar={bar} onGift={onGift} after={firstButton} last={place} />
    </>
  );
}
