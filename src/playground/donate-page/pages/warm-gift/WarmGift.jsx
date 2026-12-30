import { WarmOpening } from '../../given/warm/WarmOpening.jsx';

export const theme = 'dusk';

/** Cold to warm, with a gift from hand to hand: warmth goes from the giving hand over the bag, up into her smile. */
export default function WarmGift({ words }) {
  return <WarmOpening words={words} picture="gift" cause="winter" />;
}
