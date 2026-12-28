import { SETS } from '#studies/icons/sets.js';
import { SetSheet } from './SetSheet.jsx';

const sheet = (...names) => () => <SetSheet sets={SETS.filter((set) => !names.length || names.includes(set.name))} />;

export default {
  part: ['every/icons'],
  tab: 'Whole sets',
  names: { brush: 'Brush', bold: 'Bold brush and clay', pen: 'Pen', reed: 'Reed', bead: 'Bead', stamp: 'Stamp', all: 'All under each other' },
  notes: {
    brush: 'The site’s own: the dry brush of the logo, with touches of clay and gold.',
    bold: 'The site’s brush, fuller where a sign is small. It draws only some of them: the pale ones are the site’s.',
    pen: 'One thin, even line in the colour of the words. The quietest of all.',
    reed: 'Written with a broad reed pen, like Devanagari: thick one way and thin the other.',
    bead: 'A smooth thread with a single gold bead on each.',
    stamp: 'Full shapes, as a carved block prints them, with a little gold at an edge. The strongest.',
    all: 'Every icon of every set in the same order, large and as small as it stands on a page.',
  },
  about: 'Every icon of a set, drawn by one hand: large, and under it as small as it is on a page. A set is chosen whole.',
  uses: { brush: '/talks', bold: '/study/talks/the-mask-has-become-your-identity?icons=bold', pen: '/study/talks?icons=pen', reed: '/study/talks?icons=reed', bead: '/study/talks?icons=bead', stamp: '/study/talks?icons=stamp' },
  plays: null,
  on: ['paper', 'night'],
  wide: true,
  tile: { width: 1120 },
  versions: { brush: sheet('brush'), bold: sheet('bold'), pen: sheet('pen'), reed: sheet('reed'), bead: sheet('bead'), stamp: sheet('stamp'), all: sheet() },
};
