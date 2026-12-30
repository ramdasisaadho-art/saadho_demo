import { photo } from '../photos.js';

/*
  What each cause is given as, and who is in it. By a cause's key (given/giving.js):

    thing    the photograph of its card, and in it the outline of what is given, in its pixels
    people   those one finds in there

  What of them is seen is told as [middle x, middle y, how much of the width], in shares of the photograph: `card`, on the
  page; `band`, the low strip over the form; `whole`, at the thank-you, and on a laptop `wide`.
*/
const ellipse = (cx, cy, rx, ry) => Array.from({ length: 48 }, (_, i) => [cx + rx * Math.cos((i / 24) * Math.PI), cy + ry * Math.sin((i / 24) * Math.PI)]);

export const SCENES = {
  winter: {
    thing: {
      ...photo('seva-moment-settlement'),
      // The bag of warm clothes
      shape: [[515, 530], [567, 523], [652, 541], [648, 567], [662, 620], [675, 680], [675, 760], [690, 845], [706, 884], [640, 880], [540, 876], [475, 882], [480, 850], [497, 765], [505, 670], [520, 580]],
      card: [0.43, 0.634, 0.39],
      band: [0.43, 0.6, 0.56],
    },
    people: { ...photo('seva-moment-8432'), card: [0.46, 0.5, 0.54], band: [0.56, 0.33, 0.82], whole: [0.52, 0.5, 0.7], wide: [0.55, 0.4, 0.95] },
  },
  annadanam: {
    thing: { ...photo('seva-serving'), shape: ellipse(860, 648, 145, 93), card: [0.5, 0.58, 0.45], band: [0.5, 0.56, 0.62] },
    people: { ...photo('seva-meal'), card: [0.36, 0.55, 0.7], band: [0.37, 0.47, 0.72], whole: [0.36, 0.55, 0.7], wide: [0.37, 0.5, 0.72] },
  },
  ashram: {
    thing: {
      ...photo('sangha-open-arms'),
      // The room between his open arms
      shape: [[563, 856], [640, 828], [705, 800], [770, 762], [822, 745], [819, 830], [815, 885], [790, 900], [746, 952], [650, 956], [575, 930], [548, 880]],
      card: [0.5, 0.62, 0.43],
      band: [0.5, 0.5, 1],
    },
    people: { ...photo('glimpse-seekers'), card: [0.52, 0.5, 0.54], band: [0.55, 0.28, 0.78], whole: [0.52, 0.45, 0.8], wide: [0.5, 0.36, 1] },
  },
  general: {
    thing: {
      ...photo('abhishekam-kalash'),
      shape: [[116, 113], [170, 99], [330, 93], [480, 99], [528, 114], [520, 142], [512, 200], [480, 222], [478, 245], [520, 285], [562, 330], [580, 390], [572, 450], [540, 500], [470, 550], [400, 605], [340, 640], [322, 640], [270, 600], [190, 550], [125, 505], [92, 450], [81, 390], [95, 335], [130, 290], [170, 250], [165, 222], [131, 200], [128, 140]],
      card: [0.352, 0.25, 0.634],
      band: [0.42, 0.24, 1],
    },
    people: { ...photo('seva-field'), card: [0.56, 0.5, 0.54], band: [0.56, 0.4, 0.62], whole: [0.56, 0.5, 0.66], wide: [0.55, 0.45, 0.95] },
  },
};
