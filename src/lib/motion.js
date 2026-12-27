/*
  Waiting for motion to finish, instead of keeping timers in step with the CSS.

  Script that must act "once the card has folded" or "once the ripple has drained" asks
  the browser what is actually running, so the CSS stays the one place timings live:
  change a duration there and the script follows. Under reduced motion, what no longer
  moves has nothing to wait for, so nothing waits.

  Each resolves once every CSS transition (or keyframe animation) running right now on
  `el`, inside it, or on its pseudo-elements, has finished or been cancelled. Call it
  after the change that starts them has rendered (in an effect).

  `only` narrows what counts, when unrelated motion may be running in there too
  (e.g. only the lines fading out, not a field's focus colour):
    afterTransitions(form, (t) => t.transitionProperty === 'opacity')
*/

const endless = (a) => a.effect?.getComputedTiming().endTime === Infinity;

function settle(el, kind, only) {
  if (!el?.getAnimations) return Promise.resolve();
  const running = el
    .getAnimations({ subtree: true })
    .filter((a) => a instanceof kind && !endless(a) && (!only || only(a)));
  return Promise.allSettled(running.map((a) => a.finished)).then(() => {});
}

/* TODO(code, mid): "then do this, unless we have left meanwhile" is written out at some 30 places: a flag, afterTransitions(…).then(() => flag && act()), and a cleanup that
   turns the flag (sections/Talks/useListTurn.js, card/useFace.js, bar/BarPebble.jsx, components/talks/SharePanel.jsx, usePlayRing.js, studies/gallery/useGlow.js, and in nav/: tabbar/{TabBar.jsx, useTabTray.js, useTabPress.js}, menu/{MenuOverlay.jsx (twice), usePulseExit.js}, header/{useNavSheet.js, useAccountSwap.js (twice)} …).
   Add onceDone(el, act, only), which returns its own cancel, so that an effect is one line: about 100 lines less, and no flag to forget. Search for `.then(() =>`. */
/** Once the CSS transitions now running on (and in) `el` are done. */
export const afterTransitions = (el, only) => settle(el, CSSTransition, only);

/** Once the CSS keyframe animations now running on (and in) `el` are done. */
export const afterAnimations = (el, only) => settle(el, CSSAnimation, only);

/** Whether someone has asked for reduced motion (for motion run from script). */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* TODO(code, mid): "it comes up by its light", el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') }), is written word for word at a dozen
   places: lib/unfold.js, components/talks/{PlayRing.jsx, useStayingFilm.js, rows/settle.js}, sections/Talks/find/useHintComes.js, studies/talk/useBeside.js, studies/talks/useCornerPaper.js,
   playground/play-button/PlayPress.jsx …, and with a plain 'ease' in read/sheet/. Add comesUp(el) here and use it in all of them. */
/** A motion token as script needs it, so its value stays in tokens.css: a curve, or a duration in ms. */
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
/* TODO(code, low): a second reader of a CSS time beside readPace() of lib/pace.js, which says that nothing else should be one; and it asks for the computed style twice.
   Make it readPace(token(name)).ms. In the same go add px(name) for lengths: parseFloat(token('--nav-h')) and the like stand at over 15 places
   (sections/Talks/{useFindsPlace.js, find/useGoneBy.js, find/useGoesUp.js, bar/useReading.js, bar/usePebbleShape.js}, forms/sheet/unfoldSheet.js, studies/onPage.js …). */
export const ms = (name) => parseFloat(token(name)) * (token(name).endsWith('ms') ? 1 : 1000);
