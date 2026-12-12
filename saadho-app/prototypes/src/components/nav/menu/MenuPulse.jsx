import './menu-pulse.css';

/**
 * Donate's pulse (useMenuSteps): a wave of clay spreading from the pill over the whole
 * menu, the paper close behind it, which leaves a fresh page (menu-pulse.css).
 * The menu places it between the sections and the levels, so it passes over the first
 * and under the second.
 * pulse: useMenuSteps' pulse ({ x, y, r }), or null.
 */
export function MenuPulse({ pulse }) {
  if (!pulse) return null;
  const style = { '--px': `${pulse.x}px`, '--py': `${pulse.y}px`, '--pr': `${pulse.r}px` };
  return ['clay', 'paper'].map((tone) => (
    <div key={tone} className={`menu-pulse menu-pulse--${tone}`} style={style} aria-hidden="true" />
  ));
}
