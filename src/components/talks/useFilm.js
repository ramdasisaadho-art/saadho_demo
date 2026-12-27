import { useCallback, useEffect, useRef, useState } from 'react';

const PLAYER = 'https://www.youtube-nocookie.com';
// YouTube's own numbers for what its player is doing
const UNSTARTED = -1;
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const BUFFERING = 3;
/** So long the player may say nothing new, in ms, once its page has come or once it has said that it hasn't begun: then it is
    shown as it is, with its own button. */
const PATIENCE = 1000;

/** So long a press waits for an answer; after that it needs another. */
const WAITS_MS = 8000;

/**
 * When a player made at a press is told to play, in ms after it. Safari lets a film with sound begin only at a press, and the
 * player, which loads after it, knows of none. But what a page tells its frame within a second of a press counts as pressed
 * there too (WebKit: UserGestureToken, maximumIntervalForUserGestureForwarding). When in that second it begins to hear
 * nobody can say, so it is greeted again and again, and told to play as soon as it answers.
 */
const STILL_PRESSED = Array.from({ length: 14 }, (_, n) => (n + 1) * 70);
/** How often the player is greeted until it answers, in ms: it says nothing before, and doesn't hear as it loads. */
const GREETS_MS = 250;
/** Safari's engine sometimes stands still where a film was to begin further in, though it has what comes next (December 2026).
    After so long, in ms, it is set going again. */
const STANDS_MS = 600;

/** Stops the film that is playing now, or takes the ending off the last that played, wherever on the page it is: there is one at a time. */
let stopOther = null;

/**
 * A talk's film: YouTube's player, asked for only when it is pressed, so nothing of theirs is on the
 * page before that. One plays at a time: starting another takes the first away. At its end the player goes, before
 * YouTube's wall of other films, and what comes after it lies on its still (next/useAtEnd.jsx).
 *
 * talk:    { youtube, title }
 * onTime:  (second) => void, as it plays, about four times a second
 * onPlaying: (boolean) => void, as it begins to play, and is paused or over
 * onWaiting: (boolean) => void, as it is pressed and hasn't begun, or needs more of the film before it can go on
 * onEnd:   (stop) => void, at its end, for one that ends another way: nothing lies on its still, and it calls stop() itself (left out by all of the site)
 * Returns:
 *   on           the player is there (draw its frame)
 *   isOver       it was seen to its end, and nothing has been pressed since
 *   begun        there is something to see in it: until then its still may stay in sight
 *   play(from)   starts it at a second, or goes on with one that was paused
 *   pause()      holds it where it is, or before it has begun
 *   isPlaying()  whether it plays right now
 *   stop()       takes the player away, and what lies on its still after its end
 *   subtitles(shown)  false: YouTube's own subtitles are kept off the film, true: they are as its viewer has them
 *   frame        the <iframe>'s props
 */
export function useFilm({ talk, onTime, onPlaying, onWaiting, onEnd }) {
  const [from, setFrom] = useState(null);
  const [begun, setBegun] = useState(false);
  const [isOver, setOver] = useState(false);
  const frame = useRef(null);
  // The last it said of everything it tells: playerState, currentTime …
  const said = useRef({});
  // What it was asked to do and hasn't answered: 'play', or 'hold' if it was paused before it had begun
  const asks = useRef(null);
  const tries = useRef([]);
  const tell = useRef({});
  const isBare = useRef(false);
  useEffect(() => {
    tell.current = { onTime, onPlaying, onWaiting, onEnd };
  });
  const on = from !== null;

  // To '*': as it loads its page has no address yet, and what is sent to YouTube's is dropped. Nothing said here is a secret
  const say = useCallback((message) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), '*'), []);
  const command = useCallback((func, args = []) => say({ event: 'command', func, args }), [say]);
  const greet = useCallback(() => say({ event: 'listening', id: 1 }), [say]);
  const stop = useCallback(() => {
    setFrom(null);
    setOver(false);
  }, []);

  const waits = useRef(null);
  const wait = useCallback((isWaiting) => {
    clearTimeout(waits.current);
    tell.current.onWaiting?.(isWaiting);
  }, []);

  /** It isn't told to play any more. */
  const rest = useCallback(() => {
    tries.current.forEach(clearTimeout);
    tries.current = [];
  }, []);

  const play = useCallback(
    (second) => {
      if (said.current.playerState !== PLAYING) {
        asks.current = 'play';
        wait(true);
        waits.current = setTimeout(wait, WAITS_MS, false);
      }
      if (frame.current && said.current.playerState !== undefined) {
        if (second !== undefined) command('seekTo', [second, true]);
        command('playVideo');
        return;
      }
      if (stopOther !== stop) stopOther?.();
      stopOther = stop;
      // Pressed again before it hears, it goes on loading, unless another place is asked for
      if (!frame.current || second !== undefined) setFrom(Math.floor(second ?? 0));
      setOver(false);
      rest();
      // Greeted first: told before it answers, it plays and never says so, or fails
      tries.current = STILL_PRESSED.map((ms) => setTimeout(() => (said.current.playerState === undefined ? greet() : command('playVideo')), ms));
    },
    [command, greet, rest, stop, wait],
  );
  const pause = useCallback(() => {
    rest();
    if (asks.current) {
      asks.current = 'hold';
      wait(false);
    }
    command('pauseVideo');
  }, [command, rest, wait]);

  const shows = useRef(null);
  const showSoon = useCallback(() => {
    clearTimeout(shows.current);
    shows.current = setTimeout(() => {
      setBegun(true);
      if ((said.current.playerState ?? UNSTARTED) === UNSTARTED) wait(false);
    }, PATIENCE);
  }, [wait]);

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
    const greets = setInterval(greet, GREETS_MS);
    let stands;
    const goesOn = () => {
      const { playerState, currentTime, duration, videoLoadedFraction } = said.current;
      if (playerState !== BUFFERING) return;
      if (asks.current !== 'hold' && videoLoadedFraction * duration > currentTime + 1) {
        asks.current ??= 'play';
        command('pauseVideo');
        command('playVideo');
      }
      stands = setTimeout(goesOn, STANDS_MS);
    };
    const heard = (e) => {
      if (e.source !== frame.current?.contentWindow) return;
      let event, info;
      try {
        ({ event, info } = JSON.parse(e.data));
      } catch {
        return;
      }
      if (event === 'onAutoplayBlocked') {
        // It needs another press: its own button is shown at once
        asks.current = null;
        rest();
        setBegun(true);
        wait(false);
      }
      if (!info) return;
      if (said.current.playerState === undefined) command('addEventListener', ['onAutoplayBlocked']);
      said.current = { ...said.current, ...info };
      clearInterval(greets);
      if (info.currentTime !== undefined && isBare.current) subtitles(false);
      if (info.currentTime) tell.current.onTime?.(info.currentTime);
      if (info.playerState !== undefined) hears(info.playerState);
    };
    const hears = (state) => {
      clearTimeout(stands);
      if (state === BUFFERING) stands = setTimeout(goesOn, STANDS_MS);
      // It doesn't always say that it wasn't let begin
      if (state === UNSTARTED) showSoon();
      if (state === PLAYING) {
        rest();
        const isHeld = asks.current === 'hold';
        asks.current = null;
        if (isHeld) return command('pauseVideo');
        setBegun(true);
      }
      // Set going again (goesOn), it says that it is paused
      if (state === PAUSED && asks.current === 'play') return;
      if (state === PAUSED) asks.current = null;
      // While it waits for more of the film it goes on as it was
      if (state !== BUFFERING) tell.current.onPlaying?.(state === PLAYING);
      // Before it begins it says that it hasn't: that is no answer yet
      if (state !== UNSTARTED) wait(state === BUFFERING && asks.current !== 'hold');
      if (state !== ENDED) return;
      if (tell.current.onEnd) return tell.current.onEnd(stop);
      setFrom(null);
      setOver(true);
    };
    window.addEventListener('message', heard);
    return () => {
      window.removeEventListener('message', heard);
      rest();
      clearInterval(greets);
      [stands, shows.current].forEach(clearTimeout);
      said.current = {};
      asks.current = null;
      setBegun(false);
      tell.current.onPlaying?.(false);
      wait(false);
    };
  }, [on, stop, wait, rest, greet, command, subtitles, showSoon]);

  // What it is in may be put out of sight as a whole (the list, once a search is answered): it would be heard and not seen
  useEffect(() => {
    if (!on) return undefined;
    // Only what has been in sight can go out of it: it may be told of before it has a size
    let wasSeen = false;
    const watch = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width) wasSeen = true;
      // Taken away at its end it has no size either
      else if (wasSeen && frame.current) stop();
    });
    watch.observe(frame.current);
    return () => watch.disconnect();
  }, [on, from, stop]);

  return {
    on,
    begun: on && begun,
    isOver: !on && isOver,
    play,
    pause,
    isPlaying: () => said.current.playerState === PLAYING,
    stop,
    subtitles,
    frame: on && {
      ref: frame,
      title: talk.title,
      src: `${PLAYER}/embed/${talk.youtube}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&start=${from}`,
      allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
      referrerPolicy: 'strict-origin-when-cross-origin',
      onLoad: showSoon,
    },
  };
}
