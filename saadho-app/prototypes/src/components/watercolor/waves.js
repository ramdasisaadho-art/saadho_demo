/* The watercolour waves (WatercolorWaves): two paintings, one for a wide box and one for a
   tall one, each on a sheet of its own size in units, and the washes laid on it, first to
   last. Each wash is a shape of paint, the water it was laid in and its pigment:
     edge     points around its edge, joined by a smooth curve (smoothPath); a wash runs off
              the sheet where its points do
     pigment  [stop, pigment, strength] across the sheet from reach[0] to reach[1]: a pigment
              token (--pigment-<name>) and how much of it the water carried
     pool     how far in from its edge the pigment gathered as it dried, in sheet units: the
              wash is darkest at its edge and thins over that distance towards its middle
     hold     how much of its pigment stayed in its middle (0 none, 1 all)
     rim      the dark line along its edge where the pigment dried (0 none, 1 full)
     wander   how far its edge wanders from the drawn curve, and how slowly (the noise's
              frequency): a long, slow wander is wet paper, a short one is a brush
     clouds   how unevenly the pigment settled: the size of its clouds (frequency) and their
              contrast
   Both keep the paint where words sit and away from where a photo's figure is likely to be:
   the wide one flows in from the left and thins out before the right third, the tall one
   leaves the top bare but for a little sky and flows across the lower half. */

// The painting for a wide box: the paint on the left, thinning out to the right
const WIDE = [
  // The wet ground: an apricot haze laid first, so no paper shows bare between the waves
  {
    edge: [[-80, -80], [700, -80], [900, 300], [1000, 600], [900, 1080], [-80, 1080]],
    reach: [0, 1000],
    pigment: [[0, 'apricot', 0.3], [0.5, 'apricot', 0.18], [1, 'apricot', 0]],
    pool: 40, hold: 0.8, rim: 0, wander: [120, 0.003], clouds: [0.003, 2],
  },
  // A cloudy blue sky, at the top left
  {
    edge: [[-80, -80], [860, -80], [800, 90], [640, 230], [420, 300], [160, 340], [-80, 330]],
    reach: [0, 860],
    pigment: [[0, 'blue', 0.5], [0.55, 'blue', 0.36], [1, 'blue', 0]],
    pool: 40, hold: 0.55, rim: 0.2, wander: [70, 0.004], clouds: [0.0035, 3.4],
  },
  // The apricot curl, its edge sweeping down from the top left and away to the right
  {
    edge: [[-60, -60], [1300, -60], [1220, 110], [1040, 200], [860, 280], [680, 370], [540, 410], [430, 370], [340, 260], [240, 140], [110, 60], [-60, 50]],
    reach: [0, 1300],
    pigment: [[0, 'apricot', 0.75], [0.5, 'apricot', 0.65], [1, 'apricot', 0]],
    pool: 36, hold: 0.1, rim: 1, wander: [40, 0.006], clouds: [0.0045, 2.6],
  },
  // The blue ribbon, turning violet as it dips and rises
  {
    edge: [[-60, 190], [110, 180], [240, 220], [340, 310], [450, 410], [600, 470], [780, 470], [920, 430], [1020, 390], [1110, 375], [1130, 440], [1040, 490], [940, 560], [800, 620], [610, 640], [470, 600], [370, 510], [260, 420], [120, 380], [-60, 400]],
    reach: [0, 1130],
    pigment: [[0, 'blue', 0.9], [0.28, 'blue', 0.8], [0.45, 'violet', 0.7], [0.75, 'violet', 0.4], [1, 'blue', 0]],
    pool: 34, hold: 0.22, rim: 1, wander: [40, 0.006], clouds: [0.0045, 3.2],
  },
  // Rose, warming to apricot as it runs on to the right
  {
    edge: [[-60, 450], [120, 430], [290, 460], [430, 540], [580, 620], [760, 660], [930, 620], [1060, 540], [1180, 500], [1300, 510], [1360, 580], [1260, 640], [1120, 700], [980, 790], [800, 850], [580, 840], [400, 780], [210, 730], [-60, 740]],
    reach: [0, 1360],
    pigment: [[0, 'rose', 0.85], [0.25, 'rose', 0.65], [0.55, 'apricot', 0.58], [1, 'apricot', 0]],
    pool: 38, hold: 0.18, rim: 1, wander: [40, 0.006], clouds: [0.0045, 2.6],
  },
  // A low blue mist along the foot, under an apricot crest
  {
    edge: [[-60, 690], [180, 670], [400, 720], [620, 800], [880, 850], [1180, 870], [1480, 850], [1680, 880], [1680, 1080], [-60, 1080]],
    reach: [0, 1600],
    pigment: [[0, 'blue', 0.65], [0.3, 'violet', 0.42], [0.5, 'apricot', 0.48], [1, 'apricot', 0.12]],
    pool: 40, hold: 0.38, rim: 1, wander: [40, 0.006], clouds: [0.004, 3],
  },
];

// The painting for a tall box (a phone held upright): only a little sky at the top, the waves
// flowing across its lower half, under where a photo above would dissolve and the words sit
const TALL = [
  // The wet ground, over the lower half
  {
    edge: [[-80, 420], [300, 520], [700, 640], [900, 700], [900, 1700], [-80, 1700]],
    reach: [0, 900],
    pigment: [[0, 'apricot', 0.32], [1, 'apricot', 0.2]],
    pool: 40, hold: 0.8, rim: 0, wander: [120, 0.003], clouds: [0.003, 2],
  },
  // A cloudy blue sky, at the top left
  {
    edge: [[-80, -80], [440, -80], [400, 120], [280, 300], [140, 420], [-80, 470]],
    reach: [0, 440],
    pigment: [[0, 'blue', 0.42], [0.6, 'blue', 0.28], [1, 'blue', 0]],
    pool: 40, hold: 0.55, rim: 0.2, wander: [60, 0.004], clouds: [0.0035, 3.4],
  },
  // The apricot crest, rising out of the left and running down across
  {
    edge: [[-60, 540], [140, 560], [330, 640], [500, 730], [680, 770], [880, 740], [880, 900], [680, 950], [470, 940], [290, 870], [130, 790], [-60, 780]],
    reach: [0, 880],
    pigment: [[0, 'apricot', 0.85], [0.6, 'apricot', 0.7], [1, 'apricot', 0.3]],
    pool: 36, hold: 0.1, rim: 1, wander: [36, 0.006], clouds: [0.0045, 2.6],
  },
  // The blue ribbon, turning violet as it dips and rises
  {
    edge: [[-60, 760], [130, 790], [300, 880], [470, 970], [640, 990], [880, 930], [880, 1080], [660, 1140], [460, 1130], [280, 1060], [120, 990], [-60, 970]],
    reach: [0, 880],
    pigment: [[0, 'blue', 1], [0.4, 'violet', 0.8], [1, 'blue', 0.36]],
    pool: 34, hold: 0.22, rim: 1, wander: [36, 0.006], clouds: [0.0045, 3.2],
  },
  // Rose, warming to apricot as it runs on to the right
  {
    edge: [[-60, 1050], [150, 1040], [340, 1110], [530, 1210], [720, 1250], [880, 1220], [880, 1390], [660, 1430], [440, 1380], [230, 1300], [-60, 1280]],
    reach: [0, 880],
    pigment: [[0, 'rose', 0.95], [0.5, 'rose', 0.7], [1, 'apricot', 0.5]],
    pool: 38, hold: 0.18, rim: 1, wander: [36, 0.006], clouds: [0.0045, 2.6],
  },
  // A low blue mist along the foot, under an apricot crest
  {
    edge: [[-60, 1300], [190, 1330], [410, 1420], [630, 1470], [880, 1450], [880, 1700], [-60, 1700]],
    reach: [0, 880],
    pigment: [[0, 'blue', 0.75], [0.45, 'violet', 0.5], [1, 'apricot', 0.48]],
    pool: 40, hold: 0.38, rim: 1, wander: [36, 0.006], clouds: [0.004, 3],
  },
];

/** A smooth closed curve through `points` (Catmull-Rom, as cubic Béziers), for a path's d. */
function smoothPath(points) {
  const n = points.length;
  const at = (i) => points[(i + n) % n];
  const r = (v) => Math.round(v);
  let d = `M${points[0].join(',')}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1.map(r)} ${c2.map(r)} ${p2.join(',')}`;
  }
  return `${d}Z`;
}

const painting = (width, height, washes) => ({
  width,
  height,
  washes: washes.map((wash) => ({ ...wash, d: smoothPath(wash.edge) })),
});

/** The paintings by the shape of the box they fill, each its sheet's size and its washes,
    first to last, each with its edge as a path (d). */
export const WAVES = {
  wide: painting(1600, 1000, WIDE),
  tall: painting(800, 1600, TALL),
};
