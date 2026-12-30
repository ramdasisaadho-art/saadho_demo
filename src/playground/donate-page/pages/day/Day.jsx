import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';
import { useGift } from '../../given/useGift.js';
import { AfterDark } from './AfterDark.jsx';
import { useClock } from './clock.js';
import { HOURS } from './drafts.js';
import { Dusk } from './Dusk.jsx';
import { Fires } from './Fires.jsx';
import { FOOTER } from './footerWords.js';
import { GiftSheet } from './GiftSheet.jsx';
import { Ground } from './Ground.jsx';
import { Hall } from './Hall.jsx';
import { LateLight } from './LateLight.jsx';
import { Morning } from './Morning.jsx';
import { Noon } from './Noon.jsx';
import { Opening } from './Opening.jsx';
import { photoOf } from './photos.js';
import { Prayer } from './Prayer.jsx';
import { useGiven } from './useGiven.js';
import './day.css';

export const theme = 'dusk';

const PHOTOS = {
  morning: photoOf('garden-satsang', { position: '58% 50%', focus: '50% 34%' }),
  meal: photoOf('seva-serving', { position: '42% 50%' }),
  row: photoOf('seva-meal-row', { position: '60% 60%' }),
  ashram: photoOf('ashram-courtyard', { position: '50% 60%' }),
  night: photoOf('seva-moment-wa0056', { position: '50% 78%' }),
  fire: photoOf('seva-circle', { position: '52% 50%' }),
};

/**
 * The page is one day at the ashram, from morning to night. Its colour goes with the hours (clock.js, Ground.jsx); in the evening the light leaves the valley as one
 * scrolls (Dusk.jsx); and once one has given, the lamp is lit in its hall (Hall.jsx).
 */
export default function Day({ words, giving }) {
  const { hero, dana, streams, winter, nitya, fires, prayer, bar, form, extra } = words;
  const gift = useGift(giving);
  const noon = useRef(null);
  const late = useRef(null);
  const dusk = useRef(null);
  const clock = useClock({ noon, late, dusk });
  const page = useRef(null);
  const hall = useRef(null);
  const sheetTitle = useRef(null);
  const thanks = useRef(null);
  const phase = useGiven(gift.isDone, { page, hall, title: thanks });
  // The sheet stays until all is dark
  const isGiving = !gift.isDone || phase === 'open' || phase === 'goes';
  const slide = (key) => hero.slides.find((one) => one.key === key);

  const toSheet = (how = 'smooth') => page.current.querySelector('.day-sheet').scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : how, block: 'start' });
  const give = (button) => {
    flushSync(() => gift.start(button.gift));
    sheetTitle.current?.focus({ preventScroll: true });
    toSheet();
  };
  const again = () => {
    flushSync(gift.again);
    sheetTitle.current?.focus({ preventScroll: true });
    toSheet('instant');
  };
  const annadanam = slide('annadanam');
  return (
    <main className="day" ref={page}>
      <Ground clock={clock} />
      <Opening title={{ name: form.heading.split(':')[0], rest: bar.line }} quote={dana.quote} button={prayer.button} onGive={give} />
      <Morning hour={HOURS.morning} stream={streams.groups[0]} photo={PHOTOS.morning} />
      <Noon ref={noon} hour={HOURS.noon} title={annadanam.title} text={extra.annadanam} buttons={annadanam.buttons} meal={PHOTOS.meal} row={PHOTOS.row} onGive={give} />
      <LateLight ref={late} hour={HOURS.late} dana={dana} ashram={slide('ashram')} photo={PHOTOS.ashram} onGive={give} />
      <Dusk ref={dusk} clock={clock} hour={HOURS.dusk} quote={nitya.quote} offering={slide('monthly')} onGive={give} />
      {winter && <AfterDark hour={HOURS.dark} winter={winter} last={slide('winter').last} photo={PHOTOS.night} onGive={give} />}
      <Fires fires={fires} photo={PHOTOS.fire} />
      {isGiving && (
        <Prayer prayer={prayer} isGone={phase === 'goes'}>
          <GiftSheet ref={sheetTitle} gift={gift} words={form} note={hero.note} toHead={toSheet} />
        </Prayer>
      )}
      <Hall ref={hall} titleRef={thanks} phase={phase} summary={gift.summary} words={form} footer={FOOTER} onAgain={again} />
    </main>
  );
}
