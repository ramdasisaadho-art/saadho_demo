import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/*
  One of several is open, in its place among the names of the others. Another is pressed: what is told of the open one goes by light, the names glide to
  where they will be, and what opens comes by light as they make room. Only `transform` and `opacity` move, however tall the words are.

    const { whole, open, choose } = useOpensInPlace({ first: 0 });
    <div ref={whole}>                            as tall as with the tallest of them open, so nothing under it ever moves
      <li data-glides data-open={i === open ? '' : undefined}>     all that differs in an open one hangs on data-open, in the CSS
        <… data-shut />                          what is there only while it is shut (its name, where it is written otherwise once it is open)
        <… data-lights />                        what is there only while it is open: each a little after the one before
      </li>
      <p data-glides>…</p>                       what stands under them, and goes along
    </div>

  first: the one that is open from the start; -1: none is, and the open one can be shut by pressing it again
*/

// When what opens begins to come, as a part of the way the names go; and from one line of it to the next
const COMES_AT = 0.42;
const STEP_MS = 90;
const RISES = 8;

export function useOpensInPlace({ first = 0 } = {}) {
  const [open, setOpen] = useState(first);
  const whole = useRef(null);
  const wanted = useRef(first);
  const running = useRef([]);
  useTallest(whole);

  const choose = async (pressed) => {
    const next = pressed === wanted.current ? first : pressed;
    if (next === wanted.current) return;
    wanted.current = next;
    const all = whole.current;
    const run = (el, frames, timing) => {
      const animation = el.animate(frames, { fill: 'both', ...timing });
      running.current.push(animation);
      return animation;
    };
    const light = token('--ease-tone');
    const glides = [...all.querySelectorAll('[data-glides]')];
    const partsOf = (at, which) => [...(glides[at]?.querySelectorAll(which) ?? [])];
    const was = glides.findIndex((el) => el.dataset.open !== undefined);

    const goes = [...partsOf(was, '[data-lights]'), ...partsOf(next, '[data-shut]')];
    await Promise.allSettled(goes.map((el) => run(el, { opacity: 0 }, { duration: ms('--dur-quick'), easing: light }).finished));
    // Another was pressed meanwhile: that one goes on from here
    if (wanted.current !== next || !whole.current) return;

    const were = glides.map((el) => el.getBoundingClientRect().top);
    flushSync(() => setOpen(next));
    running.current.forEach((animation) => animation.cancel());
    running.current = [];

    const isStill = prefersReducedMotion();
    const duration = isStill ? 0 : ms('--dur-unfold') * 1.25;
    glides.forEach((el, i) => {
      const by = were[i] - el.getBoundingClientRect().top;
      if (by && !isStill) run(el, { transform: [`translateY(${by}px)`, 'none'] }, { duration, easing: token('--ease-unfold') });
    });
    for (const el of partsOf(was, '[data-shut]')) run(el, { opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: duration * 0.2, easing: light });
    partsOf(next, '[data-lights]').forEach((el, i) => {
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
