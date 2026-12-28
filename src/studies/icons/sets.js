import { ICON_SET } from '#components/icons/iconSet.js';
import { OpenCircle } from '#components/talks/OpenCircle.jsx';
import { boldSet } from './boldSet.js';
import bead from './sets/bead.js';
import pen from './sets/pen.js';
import reed from './sets/reed.js';
import stamp from './sets/stamp.js';

/*
  THE ICON SETS one can try on a study page (?icons=reed), each drawn by one hand. One is chosen whole, never by the icon.

    { name, title, about, drawings, playButton, isPartial }

  name        in the address
  title       one word that says what one sees;  about: a sentence or two, what is different in it and what to look at; it is said in the panel
  drawings    a drawing (components/icons/strokes.js) for every name in the site's own list, components/icons/iconSet.js. It may also have what is a component
              on the site, by the names in PARTS below: a component of its own, put there by withIconDesign and useIconDesign (components/icons/iconDesign.jsx)
  playButton  the theater's play button in that hand, a Face of components/talks/PlayRing.jsx
  isPartial   it means to draw only some of them. What it hasn't stays the site's own: the panel shows those it has, and says so

  A new set:  a file in sets/ or beside this one, its import, and a line in SETS below, in the order they are listed.
              While a set that should be whole lacks something, the panel and the browser's console say what.
  To make one the site's own:  move its file and what it takes from sets/ to components/icons/, write in iconSet.js `export const ICON_SET = reed.drawings`,
              and give Room.jsx (components/talks/read/sheet/) its playButton in place of OpenCircle. Here the brush's lines then take its place.
*/

/** The site's own, as its list has it. */
const brush = {
  name: 'brush',
  title: 'Brush',
  about: 'The dry brush of the logo, with touches of clay and gold. Come near one and its strokes move.',
  drawings: { ...ICON_SET },
  playButton: OpenCircle,
};

/** What a set may draw besides the site's list: components, by the name the site asks for them, and what they are called.
 * props: what one is given where it is shown by itself. */
export const PARTS = {
  shareSign: { title: 'signs in Share', props: { name: 'facebook' } },
  quotation: { title: 'quotation marks' },
  profile: { title: 'account' },
  trail: { title: 'line of steps', props: { name: 'flame' } },
  carousel: { title: 'gallery dots', props: { active: true } },
};

export const SETS = [
  brush,
  {
    name: 'bold',
    title: 'Bold brush and clay',
    about: 'The site’s brush, fuller where a sign is small. Look at the question marks and Share.',
    drawings: boldSet,
    isPartial: true,
  },
  pen,
  reed,
  bead,
  stamp,
];
export const OWN_SET = brush.name;

export const setNamed = (name) => SETS.find((set) => set.name === name) ?? brush;

/** What a set that should be whole has yet to draw. */
export const missingIn = ({ drawings, playButton, isPartial }) => isPartial ? [] : [...Object.keys(brush.drawings).filter((name) => !drawings[name]?.art), ...(playButton ? [] : ['play button'])];

/** The drawing behind a name of the site's list: the set's, or the site's where it has none. */
export const drawingOf = ({ drawings }, name) => (drawings[name]?.art ? drawings[name] : brush.drawings[name]);

for (const set of SETS) {
  const unknown = Object.keys(set.drawings).filter((name) => !(name in brush.drawings) && !(name in PARTS));
  if (unknown.length) console.warn(`The icon set “${set.title}” draws what nothing asks for: ${unknown.join(', ')}.`);
  const missing = missingIn(set);
  if (missing.length) console.warn(`The icon set “${set.title}” isn’t whole. It lacks: ${missing.join(', ')}. The site’s own stand there.`);
}
