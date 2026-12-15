/* The watercolour edges' paintings (WatercolorEdge), by name: each is a band where one surface
   of the page turns into another. The WebP files are made by scripts/build-watercolor.py, from
   the paintings in ../assests/watercolor, and graded to the two surfaces each joins; never edit
   them by hand. Two kinds:
     the mountains, whole paintings of hills and cloud, bold, for a moment or two on the page;
     the washes, the soft paint of the two gentle paintings (a mist and some wisps) laid again
     on each pair of surfaces in its own colour, for every change of colour on the page.

   top, foot: the surface the painting begins and ends on (tokens), which the band shows until
              the painting has soaked in
   focus:     where a band too wide or too narrow for the painting cuts it (object-position):
              toward its hills, away from its flat ends (the middle when left out)
   depth:     how tall the band is against the painting's width, as a share of a third of it
              (1 when left out): a wash is lower than the mountains, and its file is cut to
              the same shape, so the band shows it whole */
import clayPeaks from './paintings/clay-peaks.webp';
import clayFoothills from './paintings/clay-foothills.webp';
import duskRidges from './paintings/dusk-ridges.webp';
import skyMist from './paintings/sky-mist.webp';
import sandIn from './paintings/sand-in.webp';
import sandOut from './paintings/sand-out.webp';
import sandIn2 from './paintings/sand-in-2.webp';
import sandOut2 from './paintings/sand-out-2.webp';
import goldIn from './paintings/gold-in.webp';
import goldOut from './paintings/gold-out.webp';
import goldIn2 from './paintings/gold-in-2.webp';
import goldOut2 from './paintings/gold-out-2.webp';
import nightIn from './paintings/night-in.webp';
import nightOut from './paintings/night-out.webp';
import nightIn2 from './paintings/night-in-2.webp';
import nightOut2 from './paintings/night-out-2.webp';
import clayIn from './paintings/clay-in.webp';
import clayOut from './paintings/clay-out.webp';
import clayIn2 from './paintings/clay-in-2.webp';
import clayOut2 from './paintings/clay-out-2.webp';

// A wash between two pale surfaces is a low band; into the night or the clay, a taller one
const LOW = 0.55;
const TALL = 0.8;

export const PAINTINGS = {
  // The mountains
  // Terracotta mountains rising out of the paper into the clay
  'clay-peaks': { src: clayPeaks, top: '--paper', foot: '--clay-600', focus: '50% 12%' },
  // The clay breaking into warm, sunlit foothills, and back into the paper
  'clay-foothills': { src: clayFoothills, top: '--clay-600', foot: '--paper', focus: '50% 60%' },
  // Golden ridges at dusk, darkening into the night
  'dusk-ridges': { src: duskRidges, top: '--paper', foot: '--bark', focus: '50% 15%' },
  // The night lifting into a sky of warm, sunlit cloud, and on into the paper
  'sky-mist': { src: skyMist, top: '--bark', foot: '--paper', focus: '50% 55%' },

  // The washes
  // An ochre mist settling from the paper into the sand, and faint wisps lifting out of it
  'sand-in': { src: sandIn, top: '--paper', foot: '--paper-2', depth: LOW },
  'sand-out': { src: sandOut, top: '--paper-2', foot: '--paper', depth: LOW },
  // The same two the other way about: wisps settling, the mist lifting
  'sand-in-2': { src: sandIn2, top: '--paper', foot: '--paper-2', depth: LOW },
  'sand-out-2': { src: sandOut2, top: '--paper-2', foot: '--paper', depth: LOW },
  // The mist and the wisps in a deeper ochre, into the pale gold and out of it
  'gold-in': { src: goldIn, top: '--paper', foot: '--ochre-soft', depth: LOW },
  'gold-out': { src: goldOut, top: '--ochre-soft', foot: '--paper', depth: LOW },
  'gold-in-2': { src: goldIn2, top: '--paper', foot: '--ochre-soft', depth: LOW },
  'gold-out-2': { src: goldOut2, top: '--ochre-soft', foot: '--paper', depth: LOW },
  // Umber wisps at dusk, the dark rising into them; the dark thinning into wisps at dawn
  'night-in': { src: nightIn, top: '--paper', foot: '--bark', depth: TALL },
  'night-out': { src: nightOut, top: '--bark', foot: '--paper', depth: TALL },
  // The night coming in as a mist, and going out as one
  'night-in-2': { src: nightIn2, top: '--paper', foot: '--bark', depth: TALL },
  'night-out-2': { src: nightOut2, top: '--bark', foot: '--paper', depth: TALL },
  // Terracotta wisps, the clay rising into them and thinning out of them
  'clay-in': { src: clayIn, top: '--paper', foot: '--clay-600', depth: TALL },
  'clay-out': { src: clayOut, top: '--clay-600', foot: '--paper', depth: TALL },
  // The clay coming in as a mist, and going out as one
  'clay-in-2': { src: clayIn2, top: '--paper', foot: '--clay-600', depth: TALL },
  'clay-out-2': { src: clayOut2, top: '--clay-600', foot: '--paper', depth: TALL },
};

/* The washes for each surface that isn't the paper, { top, foot }: the paper turning into it and
   back out of it. Where a surface comes more than once on a page, each in turn takes the next
   pair, so no two look alike (WatercolorContext's wash). */
export const WASHES = {
  sand: [
    { top: 'sand-in', foot: 'sand-out' },
    { top: 'sand-in-2', foot: 'sand-out-2' },
  ],
  night: [
    { top: 'night-in', foot: 'night-out' },
    { top: 'night-in-2', foot: 'night-out-2' },
  ],
  gold: [
    { top: 'gold-in', foot: 'gold-out' },
    { top: 'gold-in-2', foot: 'gold-out-2' },
  ],
  clay: [
    { top: 'clay-in', foot: 'clay-out' },
    { top: 'clay-in-2', foot: 'clay-out-2' },
  ],
};
