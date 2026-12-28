import { useId } from 'react';
import { CUTOUTS } from '#components/icons/playRing.js';
import './open-circle.css';

/** What moves by itself: a drawing of its own, over the ones before it. */
const Layer = ({ name, ...drawing }) => <svg className={`open-circle__${name}`} viewBox="0 0 100 100" focusable="false" {...drawing} />;

/** The site's own strokes. */
const BRUSHED = {
  strokes: (
    <>
      <path d="M68 11C43 -2 12 16 10 45Q10 36 14 30C3 54 19 85 46 88L38 86C61 92 84 77 89 55L88 63Q92 52 90 39L92 44 90 34 94 44 93 35C101 62 84 89 60 94L66 91C42 101 12 85 6 61L8 65C-2 41 12 8 43 5L37 7Q54 3 68 11Z" />
      <path d="M17 74C-1 48 21 5 57 10 29 8 5 41 17 74ZM76 78Q90 64 87 43 92 67 76 78ZM5 35Q9 16 33 7 11 13 5 35ZM51 97Q78 95 91 73 79 97 51 97ZM86 35 87 40 88 37Z" opacity=".72" />
      <path d="M12 28Q2 47 14 67 5 49 12 28ZM90 70Q83 85 67 90Q82 84 90 70Z" fill="var(--ground)" opacity=".75" />
    </>
  ),
  bead: (
    <>
      <path d="M72 17C72 10 83 9 84 16 85 23 75 26 72 19Z" fill="var(--pigment-gold)" />
      <path d="M73 18Q76 24 83 18C81 24 74 24 73 18Z" />
    </>
  ),
  play: (
    <>
      <path d={CUTOUTS.play} />
      <path d={CUTOUTS.grain} opacity=".64" />
    </>
  ),
  left: <path d={CUTOUTS.left} />,
  right: <path d={CUTOUTS.right} />,
  stop: <path d={CUTOUTS.stop} />,
};

/** The drawing in the reader's PlayRing. The bead and the opening travel together.
 * The centre always says what a press will do, including replay after the last word.
 *
 * Each thing that moves is a layer. A browser turns a whole box, or lets it fade, without drawing it anew, and goes on evenly while the page
 * is busy, as it is just after a press, when YouTube's player comes. What moves within a drawing would stand still for so long.
 *
 * drawn: the strokes, where another hand draws them (studies/icons/sets/): as BRUSHED has them.
 * children: a centre with its own motion, inside the same moving rim and bead. */
export function OpenCircle({ mode, isLed, isRound, arrive, drawn = BRUSHED, children }) {
  const id = useId();
  const brushed = `url(#${id})`;

  return (
    <span className="open-circle" data-mode={mode} data-seeking={isLed || undefined} data-waiting={isRound || undefined} aria-hidden="true">
      <span className="open-circle__place">
        <span className="open-circle__brush">
          <Layer name="strokes" fill={brushed}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2=".7" y2="1">
                <stop stopColor="var(--lamp)" />
                <stop offset=".42" stopColor="var(--line)" />
                <stop offset="1" stopColor="var(--sign-lit, var(--clay-700))" />
              </linearGradient>
            </defs>
            {drawn.strokes}
          </Layer>
          <Layer name="pool" fill="var(--pigment-gold)">
            <circle cx="78" cy="17" r="9" />
          </Layer>
          <Layer name="wait" fill="var(--light)" onAnimationIteration={arrive} onAnimationEnd={arrive}>
            <circle cx="78" cy="17" r="8" />
          </Layer>
          <Layer name="bead" fill={brushed}>
            {drawn.bead}
          </Layer>
        </span>
      </span>

      {children ?? <Centre drawn={drawn} />}
    </span>
  );
}

function Centre({ drawn }) {
  return (
    <>
      <span className="open-circle__play">
        <Layer name="tip">
          {drawn.play}
        </Layer>
      </span>
      <span className="open-circle__pause">
        <Layer name="voice">
          {drawn.left}
        </Layer>
        <Layer name="voice">
          {drawn.right}
        </Layer>
      </span>
      <Layer name="stop">
        {drawn.stop}
      </Layer>
    </>
  );
}
