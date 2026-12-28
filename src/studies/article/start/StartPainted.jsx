import { boundsOf, paint, strokesOf } from './brushLetter.js';
import { FirstLetter, riseOf } from './Drawn.jsx';
import './start-painted.css';

/** The faces the hand reads a letter from, and its brush in each */
const FACES = {
  en: { token: '--font-sans', brush: { wide: 13 } },
  hi: { token: '--font-devanagari', brush: { wide: 9.5 } },
};
const THINNER = 0.62;

const formOf = async (letter, lang) => {
  const { token, brush } = FACES[lang] ?? FACES.en;
  const font = (px) => `300 ${px}px ${getComputedStyle(document.documentElement).getPropertyValue(token)}`;
  await document.fonts.load(font(100), letter);
  const { strokes, dabs, half } = strokesOf(letter, font);
  // The brush is broader than the letter's own strokes: these are drawn in by as much, so that its edge and not its middle is where a capital's is
  const rise = riseOf(font, lang) * 100;
  const edge = (brush.wide * THINNER) / 2;
  const pull = (rise - 2 * edge) / (rise - 2 * half);
  const drawnIn = ([x, y, ...rest]) => [x, (y + half) * pull - edge, ...rest];
  const { ink, gold } = paint({ strokes: strokes.map((stroke) => stroke.map(drawnIn)), dabs: dabs.map(drawnIn) }, { ...brush, thinner: THINNER });
  return {
    rise,
    ...boundsOf(ink),
    draw: () => (
      <>
        <path className="start-painted__gold" d={gold} />
        <path className="start-painted__ink" d={ink} />
      </>
    ),
  };
};

/** The first letter painted with the brush of the icons, in clay, with a little gold at its edge (brushLetter.js). */
export const StartPainted = (props) => <FirstLetter {...props} className="start-painted" formOf={formOf} lines={3} gap={props.lang === 'hi' ? 0.3 : 0.55} />;
