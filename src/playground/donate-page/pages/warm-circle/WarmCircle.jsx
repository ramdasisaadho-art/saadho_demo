import { WarmOpening } from '../../given/warm/WarmOpening.jsx';

/** A circle round the fire, a pale wash on paper: colour goes out of the fire, along the arms, into every face. */
export default function WarmCircle({ words }) {
  return <WarmOpening words={words} picture="circle" cause="ashram" onPaper />;
}
