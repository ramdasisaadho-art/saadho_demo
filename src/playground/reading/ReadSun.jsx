import { useEffect, useState } from 'react';
import { say, timeOf } from '#lib/talks/tell.js';
import { FlameBeside } from './FlameBeside.jsx';
import { Hold, Leave, Other, ReadingSheet, ToNow } from '#components/talks/read/sheet/ReadingSheet.jsx';
import { doored } from '#components/talks/read/Doored.jsx';
import { Sentences } from './Sentences.jsx';
import { useAlong } from './useAlong.js';
import { Valley } from './Valley.jsx';
import { Find } from './Find.jsx';
import { FineRing } from '#studies/talk/FineRing.jsx';
import './read-sun.css';

/** The sun's way over the hills, in a box of 100 by 100: a parabola, so that it goes over the same ground in the same time. */
const WAY = 'M0 100 Q50 -100 100 100';

/**
 * A talk is a day over the valley. What plays and pauses it is the sun: it comes up over the hills at the left as he begins, stands over the
 * snow peaks in the middle of the talk, and goes down at the right as he ends, and the light of the sky and the hills goes
 * with it. So where he is stands in the painting, once, and nowhere else. A press on its way goes there.
 */
function SunSheet(given) {
  const { reading, along, room, list } = useAlong(given);
  const { pieces, isFinding, place } = reading;
  const { text, film, talk, words, painting } = given;
  // Led by a hand, it is where the hand is until it is let go
  const [led, lead] = useState(null);
  const second = led ?? (film.isOver ? talk.seconds : (film.second ?? 0));
  const goes = () => {
    if (led === null) return;
    film.play(led);
    lead(null);
  };
  useEffect(() => {
    if (led === null) return;
    window.addEventListener('pointerup', goes);
    return () => window.removeEventListener('pointerup', goes);
  });
  const time = say(words.at, { n: timeOf(second), all: timeOf(talk.seconds) });
  return (
    <ReadingSheet reading={reading} className="read-sun" style={{ '--read-sun-at': second / talk.seconds, '--painting': `url("${painting.src}")` }}>
      <div className="read-sun__dawn" />
      <div className="read-sun__evening" />
      <div className="read-sun__light"><span className="read-sun__glow" /></div>
      <Valley painting={painting} className="read-sun__valley" />
      <div className="read-sun__hills"><span className="read-sun__glow" /></div>

      <div className="read-sun__all">
        <div className="read-sun__film" ref={place} />
        <div className="read-sun__room no-bar" ref={room} data-said-room>
          {pieces && (
            <Sentences key={text.language} ref={list} reading={reading} isFull={along.isFree || isFinding} onReach={along.reach}>
              <FlameBeside now={reading.now} />
            </Sentences>
          )}
        </div>
        <div className="read-sun__tools reading__hand">
          {along.isAway ? <ToNow reading={reading} onBack={along.back} /> : <Find reading={reading} />}
          {!given.find.isOpen && <Other reading={reading} />}
        </div>
        <Leave reading={reading} className="read-sun__leave reading__hand" />
      </div>

      <div className="read-sun__sky">
        <svg className="read-sun__way reading__hand" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={WAY} />
        </svg>
        <input
          type="range"
          className="read-sun__lead"
          aria-label={words.way}
          aria-valuetext={time}
          min="0"
          max={talk.seconds}
          step="5"
          value={second}
          onChange={(e) => lead(Number(e.target.value))}
          onKeyUp={goes}
        />
        <div className="read-sun__sun">
          <span className="read-sun__time t-meta reading__hand" aria-hidden="true">{timeOf(second)}</span>
          <Hold reading={reading} Face={FineRing} of={Infinity} className="read-sun__hold" />
        </div>
      </div>
    </ReadingSheet>
  );
}

export const ReadSun = doored(SunSheet);
