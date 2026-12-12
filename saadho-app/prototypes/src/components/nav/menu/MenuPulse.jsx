import { cx } from '../../../lib/cx.js';
import './menu-pulse.css';

/**
 * Donate's pulse (useMenuSteps): a ripple of clay spreading from the pill over the whole
 * menu, then one of the paper behind it, which leaves a fresh page (menu-pulse.css).
 * The menu places it between the sections and the levels, so it passes over the first
 * and under the second.
 * pulse: useMenuSteps' pulse ({ x, y, r }), or null.
 * wave:  the softer pulse, a band of clay with soft edges and the paper's grain.
 */
export function MenuPulse({ pulse, wave = false }) {
  if (!pulse) return null;
  const style = { '--px': `${pulse.x}px`, '--py': `${pulse.y}px`, '--pr': `${pulse.r}px` };
  return ['clay', 'paper'].map((tone) => (
    <div key={tone} className={cx('menu-pulse', `menu-pulse--${tone}`, wave && 'menu-pulse--wave')} style={style} aria-hidden="true" />
  ));
}
