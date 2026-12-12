import { WaveIcon } from '../WaveIcon.jsx';
import { PulseEcho } from './PulseEcho.jsx';
import './menu-button.css';

/**
 * ☰ on phones & tablets: the logo's two waves, which cross into the close mark while
 * the menu is open (WaveIcon.jsx). buttonRef lets the app drain the menu's ripple
 * back into it. echo: while Donate's pulse passes beneath, its cream twin's style (PulseEcho).
 */
export function MenuButton({ open, onClick, buttonRef, echo }) {
  return (
    <button
      ref={buttonRef}
      className="nav__burger"
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      aria-controls="site-menu"
      onClick={onClick}
    >
      <WaveIcon open={open} />
      {echo && (
        <PulseEcho style={echo}>
          <WaveIcon open={open} />
        </PulseEcho>
      )}
    </button>
  );
}
