import { useCallback, useEffect, useRef, useState } from 'react';

const PLAYER = 'https://www.youtube-nocookie.com';
// YouTube's own numbers for what its player is doing
const UNSTARTED = -1;
const ENDED = 0;
const PLAYING = 1;
const BUFFERING = 3;
const GREETS = { event: 'listening', id: 1 };
/** How long after its page has come the player may take to say that it plays, in ms: one that may not begin by itself never does. */
const PATIENCE = 1500;

/** So long a press waits for an answer; after that it needs another (a phone may not let the film begin by itself). */
const WAITS_MS = 8000;

/** Safari lets a film begin with sound only at a press, and a player that is made at one knows nothing of it. But what it is told within a
    second of the press counts as pressed (tried in its engine, December 2026): so it is told to play until it can hear, ms after the press. */
const STILL_PRESSED = [300, 450, 600, 750, 900];

/** Stops the film that is playing now, wherever on the page it is: there is one at a time. */
let stopOther = null;

/**
 * A talk's film: YouTube's player, asked for only when it is pressed, so nothing of theirs is on the
 * page before that. One plays at a time: starting another takes the first away. At its end the still
 * comes back, not YouTube's wall of other films.
 *
 * talk:    { youtube, title }
 * onTime:  (second) => void, as it plays, about four times a second
 * onPlaying: (boolean) => void, as it begins to play, and is paused or over
 * onWaiting: (boolean) => void, as it is pressed and hasn't begun, or needs more of the film before it can go on
 * onEnd:   (stop) => void, at its end: what is to go with it calls stop() itself (may be left out)
 * Returns:
 *   on           the player is there (draw its frame)
 *   begun        there is something to see in it: until then its still may stay in sight
 *   play(from)   starts it at a second, or goes on with one that was paused
 *   pause()      holds it where it is
 *   isPlaying()  whether it plays right now
 *   stop()       takes the player away
 *   subtitles(shown)  false: YouTube's own subtitles are kept off the film, true: they are as its viewer has them
 *   frame        the <iframe>'s props
 */
export function useFilm({ talk, onTime, onPlaying, onWaiting, onEnd }) {
  const [from, setFrom] = useState(null);
  const [begun, setBegun] = useState(false);
  const frame = useRef(null);
  // What it last said it was doing
  const doing = useRef(null);
  const tell = useRef({});
  const isBare = useRef(false);
  useEffect(() => {
    tell.current = { onTime, onPlaying, onWaiting, onEnd };
  });
  const on = from !== null;

  // to: '*' while its page is still on the way, and has no address yet
  const say = useCallback((message, to = PLAYER) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), to), []);
  const command = useCallback((func, args = []) => say({ event: 'command', func, args }), [say]);
  const stop = useCallback(() => setFrom(null), []);

  const pressed = useRef([]);
  const waits = useRef(null);
  const wait = useCallback((isWaiting) => {
    clearTimeout(waits.current);
    tell.current.onWaiting?.(isWaiting);
  }, []);

  const play = useCallback(
    (second) => {
      if (doing.current !== PLAYING) {
        wait(true);
        waits.current = setTimeout(wait, WAITS_MS, false);
      }
      if (frame.current) {
        if (second !== undefined) command('seekTo', [second, true]);
        command('playVideo');
        return;
      }
      if (stopOther !== stop) stopOther?.();
      stopOther = stop;
      setFrom(Math.floor(second ?? 0));
      const again = () => {
        if (doing.current === PLAYING) return;
        // It answers only to who has greeted it first
        say(GREETS, '*');
        say({ event: 'command', func: 'playVideo', args: [] }, '*');
      };
      pressed.current = STILL_PRESSED.map((wait) => setTimeout(again, wait));
    },
    [command, say, stop, wait],
  );
  const pause = useCallback(() => {
    pressed.current.forEach(clearTimeout);
    command('pauseVideo');
  }, [command]);

  // It says where it is only once it is asked to, and it isn't always ready to be asked as it loads
  const asked = useRef([]);
  const onLoad = () => {
    asked.current = [0, 200, 600, 1200, 1800].map((wait) => setTimeout(() => say(GREETS), wait));
    asked.current.push(setTimeout(() => setBegun(true), PATIENCE));
  };

  // YouTube documents no way to do this. Its player lets go of what draws subtitles, and takes it back with the choice
  // its viewer had made, on or off (tried December 2026). Should it stop listening, the subtitles just stay.
  // What draws them comes some time after the film has begun, on a slow line seconds later, and told before that the
  // player doesn't hear: so it is told again with every time it tells (below)
  const subtitles = useCallback(
    (shown) => {
      isBare.current = !shown;
      command(shown ? 'loadModule' : 'unloadModule', ['captions']);
    },
    [command],
  );

  useEffect(() => {
    if (!on) return;
    const heard = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      let info;
      try {
        info = JSON.parse(e.data)?.info;
      } catch {
        return;
      }
      if (info?.currentTime !== undefined && isBare.current) subtitles(false);
      if (info?.currentTime) tell.current.onTime?.(info.currentTime);
      if (info?.playerState !== undefined) {
        doing.current = info.playerState;
        if (doing.current === PLAYING) setBegun(true);
        // While it waits for more of the film it goes on as it was
        if (doing.current !== BUFFERING) tell.current.onPlaying?.(doing.current === PLAYING);
        // Before it begins it says that it hasn't: that is no answer yet
        if (doing.current !== UNSTARTED) wait(doing.current === BUFFERING);
      }
      if (info?.playerState !== ENDED) return;
      if (tell.current.onEnd) tell.current.onEnd(stop);
      else stop();
    };
    window.addEventListener('message', heard);
    return () => {
      window.removeEventListener('message', heard);
      [...pressed.current, ...asked.current].forEach(clearTimeout);
      doing.current = null;
      setBegun(false);
      tell.current.onPlaying?.(false);
      wait(false);
      if (stopOther === stop) stopOther = null;
    };
  }, [on, stop, wait, subtitles]);

  // What it is in may be put out of sight as a whole (the list, once a search is answered): it would be heard and not seen
  useEffect(() => {
    if (!on) return undefined;
    // Only what has been in sight can go out of it: it may be told of before it has a size
    let wasSeen = false;
    const watch = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) wasSeen = true;
      else if (wasSeen) stop();
    });
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, [on, stop]);

  return {
    on,
    begun: on && begun,
    play,
    pause,
    isPlaying: () => doing.current === PLAYING,
    stop,
    subtitles,
    frame: on && {
      ref: frame,
      title: talk.title,
      src: `${PLAYER}/embed/${talk.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&start=${from}`,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
      referrerPolicy: 'strict-origin-when-cross-origin',
      onLoad,
    },
  };
}
