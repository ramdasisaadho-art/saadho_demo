import { BranchGifts } from './BranchGifts.jsx';
import { BranchHero } from './BranchHero.jsx';
import './branch.css';

export const theme = 'dusk';

/**
 * The first screen and the section after it, held together by one painted branch, in the hand that painted the valley at the foot of every page: it reaches over
 * the first screen in its gold, and further down it reaches in from the other side, bare at first, and comes into young leaf. The tree that gives grows again.
 */
export default function Branch({ words }) {
  return (
    <main className="branch-page">
      <BranchHero words={words.hero} offer={words.bar.button} />
      <BranchGifts words={words.dana} />
    </main>
  );
}
