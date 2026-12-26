import { BarIcon } from '#components/icons/BarIcon.jsx';
import { BAR_ICONS } from '#components/icons/barIcons.js';
import { ArrowIcon, SignOutIcon, YouIcon } from '#components/icons/BrushIcons.jsx';
import { Emblem } from '#components/icons/Emblem.jsx';
import { EMBLEMS } from '#components/icons/emblems.js';
import { GOLD_MARKS } from '#components/icons/goldMarks.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { ORNAMENTS } from '#components/icons/ornaments.js';
import { PaintedIcon } from '#components/icons/PaintedIcon.jsx';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import { PEN_NAMES, PenIcon, PlayIcon } from '#components/icons/PenIcon.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import './icons.css';

const BRUSH = { arrow: ArrowIcon, 'sign out': SignOutIcon, you: YouIcon, play: PlayIcon, quote: QuoteIcon };

/** All of one kind, each over its name. */
const all = (names, Icon) => ({ drawn }) => (
  <ul className="icons-piece">
    {names.map((name) => (
      <li key={name} className="icons-piece__one t-meta">
        <span className="icons-piece__icon"><Icon name={name} drawn={drawn} /></span>
        {name}
      </li>
    ))}
  </ul>
);

export default {
  about: 'Every sign and drawing, by the name it is asked for by.',
  states: { drawn: { drawn: true }, 'not yet': { drawn: false } },
  ways: [['not yet', 'drawn']],
  wide: true,
  versions: {
    pen: all(PEN_NAMES, PenIcon),
    brush: all(Object.keys(BRUSH), ({ name }) => { const Icon = BRUSH[name]; return <Icon />; }),
    ornaments: all([...Object.keys(ORNAMENTS), ...Object.keys(GOLD_MARKS)], Ornament),
    emblems: all(Object.keys(EMBLEMS), Emblem),
    'the bar’s': all(Object.keys(BAR_ICONS), BarIcon),
    painted: all(Object.keys(PAINTED_ICONS), PaintedIcon),
  },
};
