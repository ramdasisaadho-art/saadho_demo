import { CUTOUTS } from '#components/icons/playRing.js';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';

/* The opening travels with the bead at (78, 17). Only the centre stays upright.
   Use the reader's own layers so a tap, a wait and a return all move as they do there. */
const gold = 'var(--pigment-gold)';
const clay = 'var(--sign)';
export const bead = (
  <>
    <path fill={gold} d="M72.6 17.6C72 10.2 82.4 9.7 83.2 16.3C84.1 23.6 73.5 24.7 72.6 17.6Z" />
    <path fill="var(--sign-lit)" opacity=".72" d="M73 16C74 11 80 10 82.4 14.3Q77.8 11.6 73 16Z" />
  </>
);

function circle({ ink, ...marks }) {
  const drawn = {
    bead,
    left: <path fill={ink} d={CUTOUTS.left} />,
    right: <path fill={ink} d={CUTOUTS.right} />,
    stop: <path fill={ink} d={CUTOUTS.stop} />,
    ...marks,
  };
  return function Circle(props) {
    return <OpenCircle {...props} drawn={drawn} />;
  };
}

export const QuietArc = circle({
  ink: clay,
  strokes: (
    <>
      <path d="M66 10C40 1 9 20 9 49C8 74 29 92 50 92C79 92 98 65 91 39L92 41Q91 34 86 25C100 41 97 67 83 81C64 102 30 100 13 77C-4 55 5 21 29 10C42 4 55 4 66 10Z" />
      <path d="M9 34Q18 9 47 8Q22 11 9 34ZM60 91Q79 86 88 68Q81 86 60 91Z" opacity=".7" />
    </>
  ),
  play: (
    <>
      <path fill={clay} d="M38 34Q38.4 30.6 42 32C50 35 62 43 68 48Q70.4 50 67 52.6Q55 62 41.6 68Q38 69.2 37.7 65C37 56 36.8 43 38 34Z" />
      <path fill={gold} d="M39.5 35.5Q39.4 50 39.8 59Q37.1 45 39.5 35.5Z" />
    </>
  ),
  left: <path fill={clay} d="M37.5 35Q39 31 45 33Q46 48 45 66Q42 69 37.5 66Q36 51 37.5 35Z" />,
  right: <path fill={clay} d="M55 34Q59 31.5 62.5 34Q64 46 62.5 66Q59 69 55 66Q54 51 55 34Z" />,
});

export const TwinStrokes = circle({
  strokes: (
    <>
      <path fill="var(--drawn)" d="M67 10C44 3 19 19 14 42L14 38Q7 58 20 80Q14 75 10 67L12 74C-5 46 10 13 38 6Q55 2 67 10Z" />
      <path fill="var(--drawn)" d="M6 43Q11 11 42 4Q15 6 6 43ZM12 59Q13 68 18 74L16 68Z" opacity=".72" />
      <path fill={clay} d="M86 27C103 47 94 82 67 92Q55 97 40 93L47 93Q36 92 28 86C67 97 102 60 86 27Z" />
      <path fill={gold} d="M30 86C56 95 84 79 89 55Q86 80 61 88Q45 93 30 86ZM66 94Q89 84 95 60Q92 85 66 94Z" />
    </>
  ),
  play: (
    <>
      <path fill={gold} d="M34 32Q59 40 71 51Q52 64 36 71Q40 55 34 32Z" />
      <path d="M32 29Q55 37 71 49L63 53L66 53Q50 62 33 69C40 57 39 40 32 29Z" />
      <path d="M34 38Q38 47 34 61Q35 51 34 38ZM42 30L60 39Q48 32 42 30Z" opacity=".7" />
    </>
  ),
  right: <path fill={clay} d={CUTOUTS.right} />,
});

export const FoldedLeaf = circle({
  ink: 'var(--sign-lit)',
  strokes: (
    <>
      <path fill="var(--sky-lamp)" opacity=".16" d="M43 8C71 4 95 25 92 53C90 72 76 92 49 91C24 91 7 70 8 48Q10 17 43 8Z" />
      <path fill="var(--sign-lit)" d="M70 13C27 -4 -8 43 19 81C-14 46 25 -10 70 13ZM85 26C107 56 81 107 35 90C76 101 104 58 85 26Z" />
      <path fill={gold} d="M9 58Q18 94 58 93Q17 99 9 58ZM27 14Q46 1 66 10Q44 4 27 14Z" />
    </>
  ),
  play: (
    <>
      <path fill="var(--sign-lit)" d="M34 27Q54 32 72 49C57 48 45 53 37 63Q39 43 34 27Z" />
      <path fill="var(--sky-lamp)" d="M36 72Q44 53 71 52Q54 66 36 72Z" />
      <path fill={gold} d="M39 69Q50 56 65 55Q49 59 39 69ZM38 32Q50 36 56 41Q42 35 38 32Z" />
    </>
  ),
  left: <path fill="var(--sign-lit)" d="M35 32Q40 34 45 38L44 65L36 69Q38 46 35 32Z" />,
  right: <path fill="var(--sky-lamp)" d="M55 36L64 31Q62 47 65 62L55 68Z" />,
});

export const InkLoop = circle({
  strokes: (
    <>
      <path fill="var(--sky-lamp)" d="M65 9C35 1 6 24 7 53Q10 91 51 94C24 96 4 76 4 50C4 19 35 -3 65 9Z" />
      <path d="M86 27C111 65 71 111 28 89L34 91Q20 85 16 76C45 108 109 78 86 27Z" />
      <path fill={clay} d="M9 43Q12 23 32 13Q13 26 9 43ZM45 97Q71 99 87 79Q74 99 45 97Z" />
    </>
  ),
  play: (
    <>
      <path fillRule="evenodd" d="M35 27Q56 36 74 49L73 51Q57 64 35 73Q32 54 35 27ZM42 39Q43 51 41 61Q50 56 60 50Q50 43 42 39Z" />
      <path fill={gold} d="M36 72Q52 65 67 55Q58 64 36 72ZM37 29Q49 34 60 42Q47 36 37 29Z" />
      <path opacity=".65" d="M32 35Q29 50 33 63L32 50ZM41 27L54 34L50 31Z" />
    </>
  ),
});
