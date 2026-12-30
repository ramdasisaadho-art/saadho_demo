import { holdPage } from '#lib/holdPage.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/*
  How the giving moves. Whoever was pressed comes along: they go from where they stand on the page to their place behind the upper edge of the sheet, which rises
  before them (on a laptop: beside it). For another cause they go down behind it, and others come up. When one has given the sheet sinks, they come to the middle, and
  their photograph comes back round them. On closing they go back to where they were on the page.

  One thing does all of it: a group lies on its whole photograph, where that is at the thank-you (near-give.css), and `placed` says how it is to be moved for its people to
  fill a given place of the window: the page's own picture of them, or their place at the sheet (.near-give__place).

  Reduced motion: nothing travels; all of it comes and goes by its light.
*/
const COMES = 760;
const GOES = 620;
const TURNS = 520;
const WORLD = 1600;

const written = ({ x, y, s }) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`;
const onScreen = (r) => r.width > 0 && r.bottom > 40 && r.top < window.innerHeight - 40;

/** dialog: the giving's own <dialog>;  cuts: GROUPS (cuts.js);  onPage(cause): the page's picture of those people, or nothing */
export function giveMoves(dialog, cuts, onPage) {
  const part = (name) => dialog.querySelector(`.near-give__${name}`);
  const group = (cause) => dialog.querySelector(`.near-group[data-key="${cause}"]`);
  const place = (cause) => part(`place[data-key="${cause}"]`).getBoundingClientRect();
  const [ground, scroll, sheet] = ['ground', 'scroll', 'sheet'].map(part);
  let letGo = null;
  let left = null;

  function placed(cause, r) {
    const el = group(cause);
    const lane = el.offsetParent.getBoundingClientRect();
    const [x0, y0, x1] = cuts[cause].box;
    const s = r.width / ((x1 - x0) * el.offsetWidth);
    return { x: r.left - lane.left - el.offsetLeft - x0 * el.offsetWidth * s, y: r.top - lane.top - el.offsetTop - y0 * el.offsetHeight * s, s };
  }

  const run = (el, frames, duration, { easing = '--ease-calm', delay = 0, ...more } = {}) => el.animate(frames, { duration, delay, easing: token(easing), fill: 'backwards', ...more });
  const still = (el) => el.getAnimations().forEach((a) => a.cancel());
  const all = () => [ground, sheet, ...dialog.querySelectorAll('.near-group, [data-comes]')];

  /** Only these people are there, at their place by the sheet. */
  function stand(cause) {
    for (const el of dialog.querySelectorAll('.near-group')) el.toggleAttribute('data-here', el.dataset.key === cause);
    const at = placed(cause, place(cause));
    group(cause).style.transform = written(at);
    return at;
  }

  /** The page's picture of them, if it is in sight: from there they come, and there they go back. */
  function source(cause) {
    const el = onPage(cause);
    return el && onScreen(el.getBoundingClientRect()) ? el : null;
  }

  function leave(el) {
    if (left) left.style.visibility = '';
    left = el;
    if (left) left.style.visibility = 'hidden';
  }

  return {
    open(cause) {
      letGo = holdPage();
      const from = source(cause);
      const r = from?.getBoundingClientRect();
      dialog.showModal();
      scroll.scrollTop = 0;
      all().forEach(still);
      const at = stand(cause);
      const { top } = sheet.getBoundingClientRect();
      if (prefersReducedMotion()) return run(dialog, { opacity: [0, 1] }, ms('--dur-slow'), { easing: '--ease-tone' }).finished;
      leave(from);
      const rise = window.innerHeight - top;
      run(ground, { opacity: [0, 1] }, 460, { easing: '--ease-tone' });
      run(sheet, { transform: [`translateY(${rise}px)`, 'none'] }, COMES, { delay: 60 });
      return run(group(cause), { transform: [written(r ? placed(cause, r) : { ...at, y: at.y + Math.max(rise, place(cause).height) }), written(at)] }, r ? COMES : COMES + 60).finished;
    },

    /** Others for those who stood there. */
    turn(was, cause) {
      const [old, el] = [group(was), group(cause)];
      const deep = place(was).height + 30;
      const before = old.style.transform;
      const at = stand(cause);
      if (prefersReducedMotion()) return run(el, { opacity: [0, 1] }, ms('--dur-slow'), { easing: '--ease-tone' });
      still(old);
      const y = at.y + place(cause).height + 30;
      run(old, { transform: [before, `translateY(${deep}px) ${before}`], visibility: ['visible', 'visible'] }, TURNS * 0.5, { easing: '--ease-fold' });
      return run(el, { transform: [written({ ...at, y }), written(at)] }, TURNS, { delay: TURNS * 0.34 });
    },

    /** The window has another size. */
    fit(cause, isDone) {
      if (dialog.open) stand(cause);
      if (isDone) group(cause).style.transform = '';
    },

    /** It is given: their world comes back round them (the dialog says data-view="done" already). */
    thank(cause) {
      const el = group(cause);
      const r = place(cause);
      const was = sheet.getBoundingClientRect().top;
      scroll.scrollTop = 0;
      const from = placed(cause, r);
      const { top } = sheet.getBoundingClientRect();
      el.style.transform = '';
      const lines = [...dialog.querySelectorAll('[data-comes]')];
      if (prefersReducedMotion()) return run(dialog, { opacity: [0, 1] }, ms('--dur-slow'), { easing: '--ease-tone' });
      run(sheet, { transform: [`translateY(${was - top}px)`, `translateY(${window.innerHeight - top + 30}px)`], visibility: ['visible', 'visible'] }, 1000, { easing: '--ease-calm' });
      lines.forEach((line, i) => run(line, { opacity: [0, 1], translate: ['0 14px', 'none'] }, 900, { delay: 1100 + i * 130, easing: '--ease' }));
      run(el, { '--near-world': [0, 1] }, WORLD, { delay: 160, easing: '--ease-tone' });
      return run(el, { transform: [written(from), 'none'] }, WORLD);
    },

    /** Once more: the sheet rises before them again. */
    again(cause) {
      const el = group(cause);
      all().forEach(still);
      const at = stand(cause);
      if (prefersReducedMotion()) return;
      run(sheet, { transform: [`translateY(${window.innerHeight - sheet.getBoundingClientRect().top}px)`, 'none'] }, COMES);
      run(el, { '--near-world': [1, 0] }, 500, { easing: '--ease-tone' });
      run(el, { transform: ['none', written(at)] }, COMES);
    },

    async close(cause, isDone) {
      const el = group(cause);
      const to = source(cause);
      const now = getComputedStyle(el).transform;
      const down = getComputedStyle(sheet).transform;
      all().forEach(still);
      const over = { fill: 'both' };
      const moves = [];
      if (prefersReducedMotion()) await run(dialog, { opacity: [1, 0] }, ms('--dur'), { easing: '--ease-tone' }).finished;
      else {
        leave(to);
        const { top } = sheet.getBoundingClientRect();
        const deep = window.innerHeight - top + 30;
        const begins = now === 'none' ? 'none' : now;
        const ends = to ? written(placed(cause, to.getBoundingClientRect())) : isDone ? begins : `translateY(${Math.max(deep, place(cause).height)}px) ${begins}`;
        moves.push(
          run(ground, { opacity: [1, 0] }, GOES * 0.8, { delay: GOES * 0.2, easing: '--ease-tone', ...over }),
          run(el, { transform: [begins, ends], ...(!to && isDone && { opacity: [1, 0] }) }, GOES, over),
        );
        if (isDone) {
          moves.push(run(el, { '--near-world': [1, 0] }, GOES * 0.8, { easing: '--ease-tone', ...over }));
          for (const line of dialog.querySelectorAll('[data-comes]')) moves.push(run(line, { opacity: [1, 0] }, GOES * 0.4, { easing: '--ease-tone', ...over }));
        } else moves.push(run(sheet, { transform: [down, `translateY(${deep}px)`] }, GOES * 0.9, { easing: '--ease-fold', ...over }));
        await Promise.allSettled(moves.map((move) => move.finished));
      }
      leave(null);
      // (what was held at its end is let go while the dialog is still open: once it is closed, Chrome no longer tells of it, and the thanks would stay unseen the next time)
      [...moves, ...dialog.getAnimations()].forEach((move) => move.cancel());
      all().forEach(still);
      dialog.close();
      letGo?.();
      letGo = null;
    },

    /** The page goes while it is open. */
    end() {
      leave(null);
      letGo?.();
      letGo = null;
    },
  };
}
