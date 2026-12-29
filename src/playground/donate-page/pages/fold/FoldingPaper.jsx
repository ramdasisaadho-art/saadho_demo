import { useImperativeHandle, useRef } from 'react';
import { token } from '#lib/motion.js';
import './folding-paper.css';

/*
  The closing fold: a plain paper that takes the open form's place, and is folded. The third leaf over the second, both over the first, the foot
  up, the head down, each with its own shade passing over it, while the whole of it comes to where the sealed letter lies.
  It is for the eye only, over everything (a popover), and never holds a live field.
*/

// When each fold begins and ends, in ms: with three leaves, and with one (a phone), which has only its foot and its head to fold
const TIMES = {
  leaves: { three: [0, 440], two: [170, 640], foot: [640, 980], head: [800, 1180], comes: [260, 1180], all: 1180 },
  one: { foot: [0, 420], head: [230, 700], comes: [120, 700], all: 700 },
};
const LAID_MS = 150;
/** Unfolding is only the way back: so much quicker. */
const BACK = 1.7;
/** Of the part that stays: the flap that comes down over it (sealed-letter.css, --fold-flap), and the foot under that. */
const [FLAP, FOOT] = [0.62, 0.9];

export function FoldingPaper({ ref }) {
  const root = useRef(null);
  const running = useRef([]);

  useImperativeHandle(ref, () => {
    const part = (name) => root.current.querySelector(`[data-part="${name}"]`);
    let open = null;
    let columns = [];

    const clear = () => {
      running.current.forEach((one) => one.cancel());
      running.current = [];
    };
    const play = (el, frames, how) => {
      const one = el.animate(frames, { fill: 'both', ...how });
      running.current.push(one);
      return one;
    };
    /** Resolves true when all of these are over, false if they were cancelled. */
    const over = (some) => Promise.all(some.map((one) => one.finished)).then(() => true, () => false);

    function set(rect, widths) {
      open = rect;
      columns = widths;
      const [one, two = 0, three = 0] = columns;
      const middle = rect.h / (1 + FLAP + FOOT);
      for (const [name, value] of Object.entries({ x: rect.x, y: rect.y, w: rect.w, h: rect.h, one, two, three, middle })) root.current.style.setProperty(`--${name}`, `${value}px`);
    }

    /** Everything of the fold, on one time: from the open sheet to `closed`, the sealed letter's place. */
    function folds(closed, back) {
      const at = columns.length > 1 ? TIMES.leaves : TIMES.one;
      const [one, two = 0, three = 0] = columns;
      const middle = open.h / (1 + FLAP + FOOT);
      const tone = token('--ease-tone');
      const how = { duration: at.all / (back ? BACK : 1), direction: back ? 'reverse' : 'normal' };
      const way = ([from, to], first, last) => [
        { ...first, offset: 0 }, { ...first, offset: from / at.all, easing: tone }, { ...last, offset: to / at.all }, { ...last, offset: 1 },
      ];
      const shade = ([from, to]) => [
        { opacity: 0, offset: 0 }, { opacity: 0, offset: from / at.all }, { opacity: 1, offset: (from + to) / 2 / at.all }, { opacity: 0, offset: to / at.all }, { opacity: 0, offset: 1 },
      ];
      const turns = (name, time, axis, angle) => [
        play(part(name), way(time, { transform: `rotate${axis}(0deg)` }, { transform: `rotate${axis}(${angle}deg)` }), how),
        play(part(`${name}-shade`), shade(time), how),
      ];
      const [sx, sy] = [closed.w / one, closed.h / middle];
      const box = (x, y, w, h) => ({ inset: `${y}px ${open.w - x - w}px ${open.h - y - h}px ${x}px` });
      const steps = [[0, box(0, 0, open.w, open.h)]];
      const all = [
        play(part('paper'), way(at.comes, { transform: 'none' }, {
          transform: `translate(${closed.x - open.x}px, ${closed.y - open.y - middle * FLAP * sy}px) scale(${sx}, ${sy})`,
        }), how),
      ];
      if (at.three) {
        all.push(...turns('three', at.three, 'Y', -179.9), ...turns('two', at.two, 'Y', -179.9));
        steps.push([at.three[1], box(0, 0, one + two, open.h)], [at.two[1], box(0, 0, one, open.h)]);
      }
      // Once the leaves lie on one another it is one sheet, which folds the other way
      const turn = at.foot[0] / at.all;
      const seen = (first, last) => [{ visibility: first, offset: 0 }, { visibility: first, offset: turn }, { visibility: last, offset: turn }, { visibility: last, offset: 1 }];
      if (turn) all.push(play(part('leaves'), seen('visible', 'hidden'), how), play(part('rows'), seen('hidden', 'visible'), how));
      all.push(...turns('foot', at.foot, 'X', 179.9), ...turns('head', at.head, 'X', -179.9));
      steps.push([at.foot[1], box(0, 0, one, open.h - middle * FOOT)], [at.head[1], box(0, middle * FLAP, one, middle)], [at.all, box(0, middle * FLAP, one, middle)]);
      all.push(play(part('cast'), steps.map(([ms, frame]) => ({ ...frame, offset: ms / at.all })), how));
      part('leaves').hidden = columns.length < 2;
      return over(all);
    }

    const show = () => {
      if (!root.current.matches(':popover-open')) root.current.showPopover();
    };
    const hide = () => {
      clear();
      if (root.current?.matches(':popover-open')) root.current.hidePopover();
    };
    const byLight = (frames) => over([play(root.current, frames, { duration: LAID_MS, easing: 'ease' })]);

    return {
      /** The plain paper comes over the form by light. rect: the sheet's;  widths: its leaves', from the left */
      lay(rect, widths) {
        hide();
        set(rect, widths);
        part('leaves').hidden = widths.length < 2;
        part('rows').style.visibility = widths.length < 2 ? 'visible' : 'hidden';
        show();
        return byLight({ opacity: [0, 1] });
      },
      /** …is folded to where the letter lies: true once it is there */
      fold: (closed) => folds(closed, false),
      /** …and gives way to it. */
      async go() {
        await byLight({ opacity: [1, 0] });
        hide();
      },
      /** The way back: from the letter to an open sheet at `rect`. */
      async unfold(closed, rect, widths) {
        hide();
        set(rect, widths);
        show();
        if (await folds(closed, true)) await byLight({ opacity: [1, 0] });
        hide();
      },
      cancel: hide,
    };
  }, []);

  return (
    <div className="folding-paper" ref={root} popover="manual" aria-hidden="true">
      <div className="folding-paper__paper" data-part="paper">
        <span className="folding-paper__cast" data-part="cast" />
        <span className="folding-paper__all" data-part="leaves">
          <span className="folding-paper__one" />
          <span className="folding-paper__two" data-part="two">
            <span className="folding-paper__shade" data-part="two-shade" />
            <span className="folding-paper__three" data-part="three">
              <span className="folding-paper__shade" data-part="three-shade" />
            </span>
          </span>
        </span>
        <span className="folding-paper__all" data-part="rows">
          <span className="folding-paper__middle" />
          <span className="folding-paper__foot" data-part="foot">
            <span className="folding-paper__shade" data-part="foot-shade" />
          </span>
          <span className="folding-paper__head" data-part="head">
            <span className="folding-paper__shade" data-part="head-shade" />
          </span>
        </span>
      </div>
    </div>
  );
}
