import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/*
  Of several names one may be open, in its place among the others. As one is pressed, what is told of another goes by light, the names glide to where
  they will be, and what opens comes by light as they make room. Pressed again it shuts. Only `transform` and `opacity` move, however tall the words are.

    const { whole, open, choose } = useOpensInPlace();
    <div ref={whole}>                            as tall as with the tallest of them open, so nothing under it ever moves
      <li data-glides data-open={i === open ? '' : undefined}>     all that differs in an open one hangs on data-open, in the CSS
        <button onClick={() => choose(i)}>…</button>
        <… data-lights />                        what is there only while it is open: each a little after the one before
        <… data-foot />                          the line at its foot, if it has one: it goes down as the place under it opens
      </li>
      <p data-glides>…</p>                       what stands under them, and goes along
    </div>
*/

const NONE = -1;
// When what opens begins to come, as a part of the way the names go; and from one line of it to the next
const COMES_AT = 0.42;
const STEP_MS = 90;
const RISES = 8;

export function useOpensInPlace() {
  const [open, setOpen] = useState(NONE);
  const whole = useRef(null);
  const wanted = useRef(NONE);
  const running = useRef([]);
  useTallest(whole);

  const choose = async (pressed) => {
    const next = pressed === wanted.current ? NONE : pressed;
    wanted.current = next;
    const all = whole.current;
    const run = (el, frames, timing) => {
      const animation = el.animate(frames, { fill: 'both', ...timing });
      running.current.push(animation);
      return animation;
    };
    const light = token('--ease-tone');
    const glides = [...all.querySelectorAll('[data-glides]')];
    const toldOf = (at) => [...(glides[at]?.querySelectorAll('[data-lights]') ?? [])];
    const was = glides.findIndex((el) => el.dataset.open !== undefined);

    await Promise.allSettled(toldOf(was).map((el) => run(el, { opacity: 0 }, { duration: ms('--dur-quick'), easing: light }).finished));
    // Another was pressed meanwhile: that one goes on from here
    if (wanted.current !== next || !whole.current) return;

    const topOf = (el) => el?.getBoundingClientRect().top;
    const feet = glides.map((el) => el.querySelector('[data-foot]'));
    const were = glides.map(topOf);
    const feetWere = feet.map(topOf);
    flushSync(() => setOpen(next));
    running.current.forEach((animation) => animation.cancel());
    running.current = [];

    const isStill = prefersReducedMotion();
    const duration = isStill ? 0 : ms('--dur-unfold') * 1.25;
    const goesFrom = (el, by) => by && !isStill && run(el, { transform: [`translateY(${by}px)`, 'none'] }, { duration, easing: token('--ease-unfold') });
    // (all is measured before anything moves again)
    const by = glides.map((el, i) => were[i] - topOf(el));
    const feetBy = feet.map((el, i) => el && feetWere[i] - topOf(el) - by[i]);
    glides.forEach((el, i) => goesFrom(el, by[i]));
    feet.forEach((el, i) => el && goesFrom(el, feetBy[i]));
    toldOf(next).forEach((el, i) => {
      const timing = { duration: ms('--dur-slow') * 1.2, delay: duration * COMES_AT + i * STEP_MS };
      run(el, { opacity: [0, 1] }, { ...timing, easing: light });
      if (!isStill) run(el, { transform: [`translateY(${RISES}px)`, 'none'] }, { ...timing, easing: token('--ease') });
    });
  };

  return { whole, open, choose };
}

/** Holds the element as tall as it is with its tallest open: measured by opening each, before anything is drawn, and again when it gets wider or narrower. */
function useTallest(ref) {
  useLayoutEffect(() => {
    const whole = ref.current;
    let width = 0;
    const measure = () => {
      const all = [...whole.querySelectorAll('li[data-glides]')];
      const was = all.findIndex((el) => el.dataset.open !== undefined);
      const opens = (at) => all.forEach((el, i) => el.toggleAttribute('data-open', i === at));
      whole.style.minHeight = '';
      const tallest = Math.max(...all.map((_, i) => (opens(i), whole.offsetHeight)));
      opens(was);
      whole.style.minHeight = `${tallest}px`;
    };
    const watch = new ResizeObserver(() => {
      if (whole.offsetWidth === width) return;
      width = whole.offsetWidth;
      measure();
    });
    watch.observe(whole);
    // The words are as wide as their face makes them
    document.fonts?.ready.then(() => whole.isConnected && measure());
    return () => watch.disconnect();
  }, [ref]);
}
