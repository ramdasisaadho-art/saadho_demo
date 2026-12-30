import { WarmOpening } from '../../given/warm/WarmOpening.jsx';

/** The meal is served, a pale wash on paper: colour begins at the serving hands and goes with the food over the leaves. */
export default function WarmFood({ words }) {
  return <WarmOpening words={words} picture="food" cause="annadanam" onPaper />;
}
