import { useEffectEvent, useLayoutEffect, useRef } from 'react';

/**
 * A place that stays in the window while one goes through something: measured at once and whenever the window changes, and its layers laid anew.
 * laid(layer, [width, height]): layer('name') is what says data-layer="name" in it. Returns the stage's ref.
 */
export function useStage(laid) {
  const stage = useRef(null);
  const lays = useEffectEvent(laid);
  useLayoutEffect(() => {
    const { current: el } = stage;
    const measure = () => {
      lays((name) => el.querySelector(`[data-layer="${name}"]`), [el.offsetWidth, el.offsetHeight]);
      el.dataset.laid = '';
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return stage;
}
