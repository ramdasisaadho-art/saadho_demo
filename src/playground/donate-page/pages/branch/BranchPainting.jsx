import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useNear } from '#lib/hooks.js';
import { drawn, prefersReducedMotion } from '#lib/motion.js';
import { branchPainter } from './growBranch.js';
import { BRANCH } from './pictures.js';
import './branch-painting.css';

/** Canvas px to a CSS px: the painting has no more. */
const SHARPEST = 2;
/** How long wood grows, and when its young leaves begin and how long they go on coming. */
const TIMES = {
  gold: { wood: 4400, leavesAt: 0, leaves: 0 },
  spring: { wood: 3600, leavesAt: 1500, leaves: 4400 },
};
/** Slower and slower towards the tips. */
const grows = (t) => 1 - (1 - t) ** 1.7;

async function loaded(src) {
  const image = Object.assign(new Image(), { decoding: 'async', src });
  await image.decode();
  return image;
}

/**
 * The painted branch, which grows from its trunk outwards and then sways a little, as in a light wind. It is decoration: nobody is told of it.
 *
 * season:   'gold' | 'spring': bare wood first, then young leaves, a few and then more
 * goes:     it may begin (until then its place is empty)
 * onGrown:  the branch is there, all of it
 * mirrored: it reaches in from the right, not from the left
 * Its parent says how wide it is and where it lies.
 * Where there is no WebGL, and with reduced motion, it comes up by its light.
 */
export function BranchPainting({ season, goes = true, onGrown, mirrored = false, className }) {
  const { painting, grows: map } = BRANCH[season];
  const whole = useRef(null);
  const canvas = useRef(null);
  const isNear = useNear(whole);
  const [state, setState] = useState('whole');
  const grown = useEffectEvent(() => onGrown?.());

  // Only script takes it away for a while: without script it is there
  useLayoutEffect(() => setState('waits'), []);

  useEffect(() => {
    if (!goes) return undefined;
    const el = canvas.current;
    let painter = null;
    let frame = 0;
    let isGone = false;
    const light = () => {
      setState('lit');
      grown();
    };

    async function begin() {
      const [paint, when] = await Promise.all([loaded(painting.src), loaded(map)]);
      if (isGone) return;
      painter = prefersReducedMotion() ? null : branchPainter(el, { painting: paint, grows: when, isSpring: season === 'spring' });
      if (!painter) return light();
      const { wood, leavesAt, leaves } = TIMES[season];
      const last = Math.max(wood, leavesAt + leaves);
      const sharp = Math.min(devicePixelRatio || 1, SHARPEST);
      const width = Math.min(painting.width, Math.round(el.clientWidth * sharp));
      painter.size(width, Math.round((width * painting.height) / painting.width));
      let since = 0;
      const step = (now) => {
        since ||= now;
        const t = now - since;
        painter.draw(grows(Math.min(1, t / wood)), leaves ? Math.min(1, Math.max(0, (t - leavesAt) / leaves)) : 1);
        if (t < last) frame = requestAnimationFrame(step);
        else end();
      };
      painter.draw(0, 0);
      setState('grows');
      frame = requestAnimationFrame(step);
    }

    // The picture itself takes the canvas's place, and only then does that go
    async function end() {
      setState('whole');
      grown();
      await drawn();
      painter?.end();
      painter = null;
    }

    begin().catch(() => !isGone && light());
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      painter?.end();
    };
  }, [goes, season, painting, map]);

  return (
    <div ref={whole} className={cx('branch-painting', mirrored && 'branch-painting--mirrored', className)} data-state={state} data-near={isNear || undefined} aria-hidden="true">
      <div className="branch-painting__sways">
        <img className="branch-painting__whole" src={painting.src} width={painting.width} height={painting.height} alt="" decoding="async" />
        <canvas className="branch-painting__grows" ref={canvas} />
      </div>
    </div>
  );
}
