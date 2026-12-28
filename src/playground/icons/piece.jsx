import { BarIcon } from '#components/icons/BarIcon.jsx';
import { BAR_ICONS } from '#components/icons/barIcons.js';
import { BRAND_NAMES, BrandIcon } from '#components/icons/BrandIcon.jsx';
import { YouIcon } from '#components/icons/BrushIcons.jsx';
import { Emblem } from '#components/icons/Emblem.jsx';
import { EMBLEMS } from '#components/icons/emblems.js';
import { GOLD_MARKS } from '#components/icons/goldMarks.js';
import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { ORNAMENTS } from '#components/icons/ornaments.js';
import { PaintedIcon } from '#components/icons/PaintedIcon.jsx';
import { PAINTED_ICONS } from '#components/icons/paintedIcons.js';
import { ICON_SET } from '#components/icons/iconSet.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { MORE } from '#studies/icons/showIcons.js';
import './icons.css';

const BRUSH = { you: YouIcon, lines: LinesIcon, quote: QuoteIcon };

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
  part: ['every/icons'],
  tab: 'All kinds',
  names: {
    icons: 'The site’s icons',
    brush: 'Drawn by hand',
    brands: 'Other companies',
    ornaments: 'Lines and beads',
    emblems: 'Emblems',
    'the bar’s': 'In the bar at the foot',
    painted: 'Painted in gold',
  },
  notes: {
    icons: 'All that the site’s one list of icons holds, by what each is for. Drawn with the brush of the logo; their strokes move as you come near them on a page.',
    brush: 'Three more in the same brush, which the places that use them move in their own way.',
    brands: 'Other companies’ signs keep their own true shape, only their colour is ours.',
    ornaments: 'Lines and marks that are only beautiful: under a title, before a line, between two parts. Nothing happens at a press.',
    emblems: 'One drawing for each path, with one point of gold. Look whether they read as one family.',
    'the bar’s': 'The four signs at the foot of a phone, drawn to be known at a glance.',
    painted: 'Painted in gold, for a large place where one drawing stands alone. The richest of all, so only one at a time.',
  },
  about: 'Every sign and drawing, by the name it is asked for by.',
  uses: '/programs/mahashivratri',
  plays: ['not yet', 'drawn'],
  tile: { width: 600 },
  states: { drawn: { drawn: true }, 'not yet': { drawn: false } },
  ways: [['not yet', 'drawn']],
  wide: true,
  versions: {
    icons: all(Object.keys(ICON_SET).filter((name) => !(name in MORE)), PenIcon),
    brush: all(Object.keys(BRUSH), ({ name }) => { const Icon = BRUSH[name]; return <Icon />; }),
    brands: all(BRAND_NAMES, BrandIcon),
    ornaments: all([...Object.keys(ORNAMENTS), ...Object.keys(GOLD_MARKS)], Ornament),
    emblems: all(Object.keys(EMBLEMS), Emblem),
    'the bar’s': all(Object.keys(BAR_ICONS), BarIcon),
    painted: all(Object.keys(PAINTED_ICONS), PaintedIcon),
  },
};
