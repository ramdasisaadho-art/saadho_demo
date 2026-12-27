import { useState } from 'react';
import { PlayRing } from '#components/talks/PlayRing.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { cx } from '#lib/cx.js';
import { isDark } from './hours.js';
import { ValleyNight } from './ValleyNight.jsx';
import './under-film.css';

const TALK = { id: 'the-mask-has-become-your-identity' };
const WORDS = { play: 'Play', pause: 'Pause', again: 'Play again' };

/** The valley as it will be seen: a film stands over it, with one sentence under that. Playing, it goes into the night; paused, back into the day. */
export function UnderFilm({ at, isNight = false, onPress }) {
  const [out, setOut] = useState({ isNight, turns: 0 });
  return (
    <div className={cx('under-film', (at === undefined ? out.isNight : isDark(at)) && 'is-night')} style={{ '--turns': `${at === undefined ? out.turns : 0}ms` }}>
      <ValleyNight at={at} isNight={isNight} isSoon onSetOut={setOut} />
      <div className="under-film__all">
        <TalkStill talk={TALK} soon className="under-film__film" />
        <PlayRing className="under-film__ring" film={{ isOn: true, isPlaying: isNight, second: 572 }} of={735} words={WORDS} onPress={onPress} />
        <p className="under-film__said t-statement-m">So do not take your speech lightly.</p>
      </div>
    </div>
  );
}
