/*
  How warmth goes through each photograph of the page, worked out once and kept as a small picture beside this file (`<name>.webp`, lossless).

    node src/playground/donate-page/pages/warm/maps/make.mjs      (from the repository's root, after a change here)

  A map says for every place WHEN the warmth is there, from 0 (at once) to 255 (not at all), for three goings of it, one in each colour:
    red    first: from the hand that lays the shawl, through what it lays it round
    green  back: from the hands to the one who gives
    blue   whole: from the people to everything, the sky last
  It is no circle: the front goes through the picture as heat does (the eikonal equation, by fast marching), quick in the lit threads of the wool, slow in
  its dark folds and across every edge, and hardly at all from one person's clothes to another's. drawWarmth.js reads it.
*/
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDE = 310;

/** Outlines in the photograph's own pixels. A later one lies over an earlier. */
const PEOPLE = {
  child: [[0, 640], [40, 605], [100, 598], [160, 606], [178, 640], [165, 690], [165, 740], [150, 780], [185, 820], [215, 815], [215, 840], [170, 880], [185, 1000], [185, 1080], [0, 1080]],
  legs: [[480, 745], [540, 725], [520, 685], [600, 710], [733, 735], [725, 800], [710, 900], [690, 1060], [470, 1060], [470, 840]],
  body: [[170, 620], [245, 620], [300, 640], [360, 695], [430, 730], [420, 790], [350, 850], [340, 1000], [180, 1000], [165, 850], [150, 780], [165, 700]],
  sleeve: [[405, 570], [430, 570], [450, 560], [430, 530], [470, 515], [530, 480], [555, 455], [570, 450], [640, 455], [645, 500], [640, 560], [665, 600], [700, 620], [715, 650], [733, 735], [650, 715], [560, 700], [520, 680], [500, 660], [450, 658], [405, 645]],
  wrap: [[322, 340], [350, 325], [425, 325], [435, 340], [450, 375], [470, 378], [540, 365], [580, 345], [625, 355], [665, 390], [690, 450], [700, 520], [712, 590], [730, 650], [760, 700], [775, 745], [755, 748], [735, 700], [715, 650], [690, 610], [665, 580], [645, 550], [640, 460], [560, 450], [530, 480], [480, 515], [430, 530], [418, 528], [400, 490], [388, 450], [375, 420], [345, 385]],
  giver: [[430, 268], [460, 272], [500, 300], [545, 335], [548, 360], [500, 375], [460, 377], [445, 360], [435, 335], [432, 300]],
  turban: [[427, 245], [440, 210], [470, 185], [490, 182], [500, 220], [590, 235], [592, 265], [625, 290], [610, 325], [585, 310], [570, 335], [545, 340], [500, 305], [460, 275], [430, 268]],
  shawlLeft: [[175, 385], [182, 378], [187, 420], [212, 470], [232, 510], [247, 550], [248, 580], [243, 615], [215, 628], [175, 612], [75, 600], [72, 590], [100, 540], [130, 490], [150, 460], [170, 430]],
  shawlRight: [[318, 340], [345, 380], [372, 410], [390, 450], [400, 485], [415, 520], [447, 565], [385, 568], [330, 550], [300, 535], [262, 525], [247, 530], [255, 505], [290, 470], [310, 430], [322, 400]],
  shawlLow: [[248, 578], [285, 580], [302, 565], [320, 560], [355, 570], [365, 600], [385, 625], [410, 645], [460, 658], [505, 660], [525, 690], [540, 725], [530, 745], [495, 745], [470, 740], [440, 760], [470, 835], [455, 838], [430, 805], [425, 780], [430, 730], [400, 708], [360, 690], [320, 660], [300, 630], [298, 600], [252, 600]],
  scarf: [[212, 470], [290, 465], [255, 505], [247, 540], [232, 510]],
  face: [[187, 360], [215, 345], [250, 360], [290, 395], [305, 425], [290, 465], [270, 480], [240, 480], [215, 470], [195, 440], [190, 400]],
  hood: [[178, 350], [190, 325], [215, 295], [222, 280], [250, 275], [290, 285], [305, 310], [318, 345], [325, 385], [310, 430], [290, 395], [250, 360], [215, 345], [185, 360]],
  handLeft: [[150, 415], [175, 410], [172, 440], [195, 475], [200, 510], [215, 560], [205, 575], [165, 570], [150, 530], [138, 490], [127, 455], [130, 430]],
  cuff: [[385, 567], [405, 570], [405, 632], [380, 628], [378, 610]],
  handRight: [[244, 545], [262, 522], [300, 535], [330, 552], [385, 570], [385, 600], [365, 597], [350, 575], [300, 572], [280, 580], [250, 570]],
};

/** `speed`: how quick it goes there (else `else`); `from`: where it begins, [x, y, r] or an outline's name; it is done once it has
    come to the outline `far`, or over that part of the picture (`reach`). `whole`: the outlines the last going begins from. */
const PHOTOS = {
  winter: {
    file: 'assets/photos/seva/hero-winter-drive-1.jpg',
    outlines: PEOPLE,
    first: {
      from: [[285, 552, 16]],
      speed: { handRight: 1.15, shawlLeft: 1, shawlRight: 1, shawlLow: 0.86, scarf: 1.1, face: 1.7, hood: 1, handLeft: 1.5, body: 0.36, cuff: 0.3, sleeve: 0.13, wrap: 0.1, else: 0.05 },
      far: 'hood',
    },
    back: {
      from: ['handRight', 'handLeft'],
      speed: { cuff: 1, sleeve: 1, wrap: 0.95, giver: 1.3, turban: 0.9, legs: 0.62, child: 0.5, shawlLeft: 1, shawlRight: 1, shawlLow: 1, scarf: 1, face: 1, hood: 1, body: 0.6, handLeft: 1, handRight: 1, else: 0.07 },
      far: 'turban',
    },
    whole: Object.keys(PEOPLE),
  },
  // The meal: from the hand at the plate, along the row
  annadanam: { file: 'assets/photos/seva/seva-meal.jpg', first: { from: [[200, 600, 14]], speed: { else: 1 }, reach: 0.44 } },
  // The hall: from its doors, over the roof, to the trees
  ashram: { file: 'assets/photos/ashram-hall.jpg', first: { from: [[1330, 1370, 40]], speed: { else: 1 }, reach: 0.4 } },
  // The walk by the river: from what they carry, to each of them, and along the sand
  monthly: { file: 'assets/photos/seva/moment-wa0056.jpg', outlines: { night: [[0, 0], [1600, 0], [1600, 840], [1000, 770], [0, 790]] }, first: { from: [[1380, 1480, 50], [560, 1090, 24]], speed: { night: 0.1, else: 1 }, reach: 0.44 } },
  // A gift from hand to hand: from the giving hand over the bag, up to her smile
  gift: {
    file: 'assets/photos/seva/moment-8509.jpg',
    outlines: {
      giver: [[0, 0], [160, 0], [290, 90], [350, 200], [420, 480], [525, 780], [480, 848], [330, 860], [420, 960], [380, 1067], [0, 1067]],
      dress: [[832, 672], [896, 600], [1072, 528], [1120, 640], [1184, 896], [1187, 1067], [704, 1067], [792, 960], [808, 848]],
      hair: [[864, 240], [896, 176], [1024, 160], [1120, 168], [1208, 240], [1192, 400], [1152, 504], [1088, 496], [1072, 328], [944, 240]],
      face: [[864, 240], [824, 336], [819, 392], [848, 496], [928, 520], [920, 608], [1080, 528], [1069, 400], [1072, 328], [1008, 304], [944, 240]],
      bag: [[392, 864], [464, 848], [480, 688], [512, 620], [600, 620], [704, 680], [768, 752], [800, 848], [792, 960], [704, 1056], [464, 1067], [424, 960]],
      hand: [[480, 688], [544, 704], [656, 728], [685, 768], [688, 816], [656, 850], [592, 832], [512, 848], [520, 784]],
    },
    first: { from: [[600, 770, 40]], speed: { hand: 1.2, bag: 1, dress: 0.95, face: 1.6, hair: 1.1, giver: 0.3, else: 0.1 }, far: 'hair' },
    whole: ['giver', 'dress', 'hair', 'face', 'bag', 'hand'],
  },
  // The meal is served: from the two hands that serve, with the food over the leaves
  food: {
    file: 'assets/photos/sangha/food-seva.jpg',
    outlines: {
      far: [[388, 201], [403, 108], [542, 108], [697, 39], [775, 93], [790, 232], [635, 302], [512, 279]],
      leaf: [[-23, 682], [0, 589], [124, 558], [233, 511], [295, 534], [357, 558], [419, 666], [496, 744], [496, 821], [295, 883], [233, 917], [24, 821]],
      pots: [[357, 449], [434, 400], [589, 410], [759, 434], [914, 511], [891, 666], [775, 697], [736, 821], [620, 852], [481, 821], [473, 666], [364, 620]],
      ladle: [[287, 387], [313, 406], [186, 620], [148, 647], [109, 589], [132, 534], [178, 534]],
      hands: [[279, 387], [310, 271], [434, 225], [465, 108], [558, 116], [496, 279], [388, 356], [318, 403]],
      other: [[589, 387], [612, 248], [697, 139], [759, 116], [775, 201], [728, 325], [666, 364]],
    },
    first: { from: [[320, 330, 30], [620, 330, 26]], speed: { hands: 1.2, other: 1.2, ladle: 1.6, leaf: 1.1, pots: 0.95, far: 0.8, else: 0.4 }, reach: 0.86 },
    whole: ['hands', 'other', 'leaf', 'pots'],
  },
  // The circle round the fire: out of the fire along the arms, into every face; the room last
  circle: {
    file: 'assets/photos/sangha/fire-circle.jpg',
    outlines: {
      people: [[0, 120], [70, 95], [150, 100], [200, 110], [290, 95], [340, 45], [400, 60], [440, 170], [510, 165], [570, 200], [620, 235], [710, 250], [740, 370], [760, 470], [847, 480], [847, 959], [0, 959], [0, 700], [0, 560], [150, 480], [150, 420], [0, 440]],
      fire: [[205, 490], [262, 400], [325, 380], [350, 440], [365, 580], [235, 595]],
    },
    first: { from: ['fire'], speed: { fire: 1.3, people: 1, else: 0.3 }, reach: 0.8 },
    whole: ['people', 'fire'],
  },
  // Winter: out of the hand that gives, over the packet, into the boy's hands and up to his smile
  packet: {
    file: 'assets/photos/seva/winter-packet.jpg',
    outlines: {
      giver: [[560, 0], [1184, 0], [1184, 700], [840, 620], [820, 500], [560, 520], [440, 520], [520, 330], [590, 200]],
      boy: [[40, 1067], [40, 640], [110, 540], [220, 470], [190, 390], [170, 240], [240, 150], [360, 150], [450, 230], [450, 380], [400, 500], [540, 600], [440, 660], [480, 780], [600, 840], [690, 900], [660, 1067]],
      packet: [[410, 640], [560, 590], [680, 470], [760, 480], [820, 660], [800, 790], [690, 880], [540, 850], [420, 740]],
      hand: [[690, 530], [860, 510], [880, 620], [760, 640], [700, 600]],
      bag: [[840, 620], [1184, 440], [1184, 1067], [740, 1067], [800, 850]],
    },
    first: { from: ['hand'], speed: { hand: 1.3, packet: 1.1, boy: 1, giver: 0.7, bag: 0.6, else: 0.3 }, reach: 0.72 },
    whole: ['giver', 'boy', 'packet', 'hand', 'bag'],
  },
  // The prayer: out of the folded hands, over the beard to the closed eyes, the shawl, and the garden last
  prayer: {
    file: 'assets/photos/receiving.jpg',
    outlines: {
      gurudev: [[625, 1067], [625, 940], [760, 830], [880, 700], [815, 430], [850, 160], [930, 50], [1100, 20], [1230, 90], [1330, 230], [1430, 480], [1440, 560], [1520, 760], [1540, 1067]],
      hands: [[625, 590], [640, 470], [760, 445], [850, 560], [890, 700], [880, 850], [760, 860], [700, 740]],
    },
    first: { from: ['hands'], speed: { hands: 1.2, gurudev: 1, else: 0.42 }, reach: 0.62 },
    whole: ['gurudev', 'hands'],
  },
  // Caps by the road: out of the hands, to the two children and the one who gives, then the road
  caps: {
    file: 'assets/photos/seva/kit-caps.jpg',
    outlines: {
      man: [[606, 108], [708, 12], [900, 60], [900, 1200], [648, 1200], [666, 960], [636, 888], [462, 720], [588, 660], [588, 600], [648, 588], [720, 396], [672, 348], [618, 276]],
      boy: [[402, 486], [468, 480], [516, 516], [522, 588], [558, 684], [522, 864], [516, 1032], [408, 1032], [384, 858], [360, 672], [414, 600]],
      girl: [[192, 402], [216, 300], [300, 252], [372, 300], [394, 420], [360, 456], [360, 504], [288, 528], [342, 720], [420, 1080], [360, 1200], [132, 1200], [156, 828], [72, 816], [96, 600], [108, 528]],
      hands: [[336, 648], [396, 600], [420, 552], [462, 564], [518, 590], [588, 594], [590, 660], [528, 678], [480, 732], [414, 740], [360, 756], [252, 768], [246, 732]],
    },
    first: { from: [[470, 640, 26]], speed: { hands: 1.1, boy: 1, girl: 1.1, man: 1, else: 0.42 }, reach: 0.88 },
    whole: ['man', 'boy', 'girl', 'hands'],
  },
  // Folded hands: out of them into the shawl, to the face, the leaves and the marigolds
  hands: {
    file: 'assets/photos/folded-hands-close.jpg',
    outlines: {
      garland: [[101, 607], [172, 607], [162, 1707], [97, 1707]],
      gurudev: [[485, 425], [586, 374], [687, 384], [748, 505], [758, 667], [859, 708], [950, 1051], [829, 1375], [799, 1707], [334, 1707], [303, 1092], [212, 1011], [293, 768], [455, 667]],
      palms: [[572, 950], [637, 890], [643, 809], [718, 805], [722, 870], [708, 970], [607, 1000]],
    },
    first: { from: ['palms'], speed: { palms: 1.2, gurudev: 1, garland: 0.9, else: 0.55 }, reach: 0.72 },
    whole: ['gurudev', 'palms'],
  },
};

const inside = (points, x, y) => {
  let is = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [[a, b], [c, d]] = [points[i], points[j]];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) is = !is;
  }
  return is;
};

/** Mean over a square of 2r + 1, twice: nearly a soft round one. */
function soften(from, w, h, r) {
  let a = from;
  for (let pass = 0; pass < 2; pass++) for (const [step, line, lines, next] of [[1, w, h, w], [w, h, w, 1]]) {
    const b = new Float32Array(a.length);
    for (let l = 0; l < lines; l++) for (let i = 0; i < line; i++) {
      let [sum, n] = [0, 0];
      for (let k = Math.max(0, i - r); k <= Math.min(line - 1, i + r); k++) { sum += a[l * next + k * step]; n++; }
      b[l * next + i * step] = sum / n;
    }
    a = b;
  }
  return a;
}

/** When a front that goes `speed` is where, from the places in `seeds`. Fast marching: a heap of what comes next. */
function march(speed, seeds, w, h) {
  const time = new Float32Array(w * h).fill(1e9);
  const done = new Uint8Array(w * h);
  const heap = [];
  const push = (t, i) => {
    let k = heap.push([t, i]) - 1;
    while (k && heap[(k - 1) >> 1][0] > heap[k][0]) { const p = (k - 1) >> 1; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let k = 0; ;) {
        let c = 2 * k + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[c][0] >= heap[k][0]) break;
        [heap[c], heap[k]] = [heap[k], heap[c]];
        k = c;
      }
    }
    return top;
  };
  for (const i of seeds) { time[i] = 0; push(0, i); }
  while (heap.length) {
    const [, i] = pop();
    if (done[i]) continue;
    done[i] = 1;
    const [x, y] = [i % w, (i / w) | 0];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [X, Y] = [x + dx, y + dy];
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const j = Y * w + X;
      if (done[j]) continue;
      const a = Math.min(X ? time[j - 1] : 1e9, X < w - 1 ? time[j + 1] : 1e9);
      const b = Math.min(Y ? time[j - w] : 1e9, Y < h - 1 ? time[j + w] : 1e9);
      const f = 1 / speed[j];
      const t = Math.abs(a - b) >= f ? Math.min(a, b) + f : (a + b + Math.sqrt(2 * f * f - (a - b) ** 2)) / 2;
      if (t < time[j]) { time[j] = t; push(t, j); }
    }
  }
  return time;
}

// (`node … make.mjs circle packet`: only those)
const asked = process.argv.slice(2);
for (const [name, { file, outlines = {}, first, back, whole }] of Object.entries(PHOTOS).filter(([one]) => !asked.length || asked.includes(one))) {
  const { width, height } = await sharp(file).metadata();
  const [w, h] = [WIDE, Math.round((WIDE * height) / width)];
  const px = width / w;
  const light = Float32Array.from(await sharp(file).resize(w, h, { fit: 'fill' }).greyscale().raw().toBuffer(), (v) => v / 255);
  const around = soften(light, w, h, 7);
  const names = Object.keys(outlines);
  const of = Int8Array.from({ length: w * h }, (_, i) => names.findLastIndex((n) => inside(outlines[n], ((i % w) + 0.5) * px, (((i / w) | 0) + 0.5) * px)));

  const seedsOf = (from) => [...Array(w * h).keys()].filter((i) => from.some((f) => (typeof f === 'string' ? of[i] === names.indexOf(f) : Math.hypot(((i % w) + 0.5) * px - f[0], (((i / w) | 0) + 0.5) * px - f[1]) < f[2])));
  /** Lit threads carry it, dark ones and edges hold it up. */
  const speedOf = (by) => {
    const own = soften(Float32Array.from(of, (n) => by[names[n]] ?? by.else), w, h, 1);
    return own.map((v, i) => {
      const edge = Math.hypot((light[i + 1] ?? light[i]) - (light[i - 1] ?? light[i]), (light[i + w] ?? light[i]) - (light[i - w] ?? light[i]));
      return (v * Math.min(2.4, Math.max(0.3, 1 + 5.5 * (light[i] - around[i])))) / (1 + 3.5 * edge);
    });
  };
  // What isn't named is only warmed by what lies beside it, and late
  const timed = ({ from, speed, far, reach }) => {
    const t = march(speedOf(speed), seedsOf(from), w, h);
    const sorted = (far ? t.filter((_, i) => names[of[i]] === far) : t).toSorted();
    const end = sorted[Math.floor(sorted.length * (far ? 0.97 : reach))];
    return t.map((v, i) => Math.min(1, (v / end) * 0.86 + (far && !(names[of[i]] in speed) ? 0.22 : 0)));
  };

  const red = timed(first);
  const green = back ? timed(back) : new Float32Array(w * h).fill(1);
  // From the people, or else from all that is warm already
  const spread = march(speedOf({ else: 1 }), whole ? seedsOf(whole) : [...red.keys()].filter((i) => red[i] < 0.7), w, h);
  const most = spread.toSorted()[Math.floor(w * h * 0.98)];
  // Up to the sky: how far it is, and how high
  const blue = spread.map((v, i) => Math.min(1, 0.5 * Math.min(1, v / most) + 0.5 * Math.min(1, v / most / 0.25) * (1 - ((i / w) | 0) / h)));

  const out = Buffer.alloc(w * h * 3);
  [red, green, soften(blue, w, h, 1)].forEach((channel, c) => channel.forEach((v, i) => { out[i * 3 + c] = Math.round(v * 255); }));
  mkdirSync(HERE, { recursive: true });
  const { size } = await sharp(out, { raw: { width: w, height: h, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(resolve(HERE, `${name}.webp`));
  console.log(name, `${w} × ${h}`, `${Math.round(size / 1024)} KB`);
}
