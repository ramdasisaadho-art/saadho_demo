import { useLayoutEffect } from 'react';

/**
 * There is one light in a row of choices: it lies behind the chosen one, and glides to the next (ways.css). Where that is, is written on it,
 * --light-from and --light-to, in px from the row's two sides; `data-light`, on the row, says that it is known. As the row gets another shape the light has its place at once.
 * row: a ref to it, whose first child is the light;  value: what decides which is chosen, the one with the checked input
 */
export function useLightGlides(row, value) {
  useLayoutEffect(() => {
    const el = row.current;
    const light = el.firstElementChild;
    /** Whether that is another place than it had */
    const put = () => {
      const one = el.querySelector(':checked')?.parentElement;
      el.toggleAttribute('data-light', Boolean(one?.offsetWidth));
      if (!one) return false;
      const was = light.style.cssText;
      light.style.setProperty('--light-from', `${one.offsetLeft}px`);
      light.style.setProperty('--light-to', `${el.clientWidth - one.offsetLeft - one.offsetWidth}px`);
      return light.style.cssText !== was;
    };
    put();
    const watch = new ResizeObserver(() => {
      if (!put()) return;
      light.style.transition = 'none';
      void getComputedStyle(light).clipPath;
      light.style.transition = '';
    });
    el.querySelectorAll('label').forEach((one) => watch.observe(one));
    return () => watch.disconnect();
  }, [row, value]);
}
