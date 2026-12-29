import { useEffect, useRef, useState } from 'react';
import { Film } from '#components/talks/Film.jsx';
import { Turns } from '#components/Turns.jsx';
import { secondsToLength } from '#lib/talks/length.js';
import { TALK } from '../../given/Video.jsx';
import './beside-film.css';

/**
 * The video the six points are from. As it plays it grows dark round it, and the line under it says which point he is speaking of: on a phone
 * that point may be out of sight. It is heard only where it is seen: once one has read on past it, it stands still.
 * moments: useMoments();  words: `transforms`;  isSeen: false where a photograph has taken its place
 */
export function BesideFilm({ moments: { props, film, now }, words: { items, video }, isSeen }) {
  const whole = useRef(null);
  const { pause, stop } = film;
  // On a phone: once it was asked for it stays with the points, also when it has come to its end or didn't begin
  const [stays, setStays] = useState(false);
  if (film.on && !stays) setStays(true);

  useEffect(() => {
    if (!isSeen) pause();
  }, [isSeen, pause]);
  useEffect(() => {
    let wasSeen = false;
    const watch = new IntersectionObserver(([{ isIntersecting }]) => {
      if (wasSeen && !isIntersecting) pause();
      wasSeen = isIntersecting;
    });
    watch.observe(whole.current);
    return () => watch.disconnect();
  }, [pause]);
  // Where the window grows a pane, or loses it, the video goes to its other place, and is made anew there
  useEffect(() => stop, [stop]);

  const point = items[now];
  return (
    <div className="seva-beside-film" ref={whole} data-on={film.on || undefined} data-stays={stays || undefined} data-nav={film.on ? 'dark' : undefined}>
      <div className="seva-beside-film__frame">
        <Film {...props} AtEnd={null} />
      </div>
      <p className="seva-beside-film__says t-body-s">
        <Turns is={!film.on ? 'talk' : point ? point.at : 'title'} wide>
          {point ? (
            <>
              <span className="seva-beside-film__at">{point.at}</span> <span className="t-strong">{point.title}</span>
            </>
          ) : (
            <a className="seva-beside-film__link" href={video.href}>
              {!film.on && <span className="seva-beside-film__watch t-strong">{video.watch}</span>} {video.title}{'\u00a0'}· {secondsToLength(TALK.seconds)}
            </a>
          )}
        </Turns>
      </p>
    </div>
  );
}
