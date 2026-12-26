import { useEffect, useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/**
 * What moves in a row of beads (BeadRow) as another is lit: a light passes behind the row from the one to the other,
 * and turns on its way if a third is pressed; the last bead opens out, or draws in, to what it carries; and where the
 * others have to make room for it, they glide. Under reduced motion each bead only changes its light.
 * row: a ref to the row;  lit: which is lit and what the last one carries, as one word
 */
export function useLightGoes(row, lit) {
  const before = useRef(null);
  // How far the row, or its beads, had been slid: once it is drawn anew that is forgotten
  const slid = useRef({ x: 0 });
  useEffect(() => {
    const el = row.current;
    const keep = (e) => (slid.current.x = e.target.scrollLeft);
    el.addEventListener('scroll', keep, { capture: true, passive: true });
    return () => el.removeEventListener('scroll', keep, { capture: true });
  }, [row]);
  useLayoutEffect(() => {
    const el = row.current;
    const was = before.current;
    const now = measure(el);
    const passing = el.querySelector('.bead-row__light');
    before.current = now;
    // The others slide in the row, or beside a last bead that is lit: where they stood, they stand
    if (was && lastLit(was) !== lastLit(now)) {
      const beads = el.querySelector('.bead-row__beads');
      const { x } = slid.current;
      (lastLit(now) ? beads : el).scrollLeft = x;
    }
    if (!was || prefersReducedMotion()) return;

    const calm = { easing: token('--ease-calm') };
    // A row that slides, or whose window has changed, isn't as it was measured
    if (!was.slides && !now.slides && was.width === now.width) {
      now.beads.forEach(({ left }, bead) => {
        const by = (was.beads.get(bead)?.left ?? left) - left;
        if (Math.abs(by) > 1) bead.animate({ translate: [`${by}px 0`, '0 0'] }, { ...calm, duration: ms('--dur-fold') });
      });
    }
    const last = el.querySelector('[data-bead="last"]');
    const grown = last && was.beads.has(last) ? now.beads.get(last).width - was.beads.get(last).width : 0;
    if (Math.abs(grown) > 1) resize(last, grown, { ...calm, duration: ms('--dur-draw') });

    if (!was.lit || !now.lit || was.lit === now.lit) return passing.getAnimations().forEach((motion) => motion.cancel());
    const [going] = passing.getAnimations();
    const box = passing.getBoundingClientRect();
    const from = going ? box.left + box.width / 2 - el.getBoundingClientRect().left + el.scrollLeft : middle(was.beads.get(was.lit));
    const light = going ? getComputedStyle(passing).opacity : 0.4;
    going?.cancel();
    const to = middle(now.beads.get(now.lit));
    passing.animate(
      { translate: [`${from}px 0`, `${to}px 0`], opacity: [light, 1, 0] },
      { ...calm, duration: ms('--dur-fold') },
    );
  }, [row, lit]);
}

const lastLit = ({ lit }) => lit?.dataset.bead === 'last';

const middle = ({ left, width }) => left + width / 2;

function measure(row) {
  const { left } = row.getBoundingClientRect();
  const beads = new Map([...row.querySelectorAll('.bead')].map((bead) => {
    const box = bead.getBoundingClientRect();
    return [bead, { left: box.left - left + row.scrollLeft, width: box.width }];
  }));
  return { beads, lit: row.querySelector('.bead[data-lit]'), width: row.clientWidth, slides: row.scrollWidth > row.clientWidth + 1 };
}

/** The bead is as wide as what it carries at once; its glass and light are seen to go there. by: how much wider it is now */
function resize(bead, by, timing) {
  const whole = 'inset(0 0 0 0 round 999px)';
  const short = `inset(0 ${Math.abs(by)}px 0 0 round 999px)`;
  bead.querySelectorAll('.bead__glass, .bead__glow, .bead__fill').forEach((part) =>
    part.animate(by > 0 ? { clipPath: [short, whole] } : { right: [`${by}px`, `${by}px`], clipPath: [whole, short] }, timing),
  );
}
