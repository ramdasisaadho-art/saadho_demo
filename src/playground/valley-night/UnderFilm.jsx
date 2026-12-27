import { useState } from 'react';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import { ValleyNight } from '#components/talks/read/valley/ValleyNight.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import '#components/talks/read/sheet/skies.css';
import './under-film.css';

const TALK = { id: 'the-mask-has-become-your-identity' };
const WORDS = { play: 'Play', pause: 'Pause', again: 'Play again' };

/** The valley as it is on the page, with little over it: a film, its button and one sentence. Playing, it goes into the night; paused, back into the day. */
export function UnderFilm({ at, isNight = false, onPress }) {
  const [sky, setSky] = useState('day');
  return (
    <div className="under-film" data-sky={sky}>
      <ValleyNight at={at} isNight={isNight} isSoon onLight={setSky} />
      <div className="under-film__all">
        <TalkStill talk={TALK} soon className="under-film__film" />
        <PlayRing className="under-film__ring" Face={OpenCircle} film={{ isOn: true, isPlaying: isNight, second: 572 }} of={735} words={WORDS} onPress={onPress} />
        <p className="under-film__said t-statement-m">So do not take your speech lightly.</p>
      </div>
    </div>
  );
}
