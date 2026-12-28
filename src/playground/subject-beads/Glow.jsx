import { useRef } from 'react';
import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import { Close } from '../tools/shared/Close.jsx';
import { LampFlame } from './LampFlame.jsx';
import { useLightPasses } from './useLightPasses.js';
import './glow.css';

/** The three ways a bead was lit before it was strung (lit-bead): each fills with a light, and as another is chosen a
    light is seen to pass behind the row from the one to the other. */
const Fill = () => (
  <>
    <span className="glow__halo" aria-hidden="true" />
    <span className="glow__ember" aria-hidden="true" />
    <span className="glow__fill" aria-hidden="true" />
    <Close />
  </>
);
const Lamp = () => (
  <>
    <span className="glow__halo" aria-hidden="true" />
    <span className="glow__fill" aria-hidden="true" />
    <LampFlame className="glow__flame" />
  </>
);
const Passing = () => <span className="glow__passing" />;

/** By name. dawn: filled with the morning;  ember: the glass stays dark and glows from its foot;  lamp: a small flame stands in it */
const LOOKS = {
  dawn: { className: 'glow glow--dawn', Light: Fill, Under: Passing },
  ember: { className: 'glow glow--ember', Light: Fill, Under: Passing },
  lamp: { className: 'glow glow--lamp', Light: Lamp, Under: Passing },
};

/** look: one of these;  the rest: BeadRow's */
export function Glow({ look, ...props }) {
  const row = useRef(null);
  useLightPasses(row, props.last ?? props.beads.find(({ isLit }) => isLit)?.key ?? null);
  return <BeadRow {...props} look={LOOKS[look]} ref={row} />;
}
