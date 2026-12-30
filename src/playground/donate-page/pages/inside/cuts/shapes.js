/*
  The things one goes through, by their own true shapes: outlines followed by hand in the photographs, in the photograph's own pixels (`size`).
  make.mjs cuts them out: the photograph with a real hole where the thing was (`<name>-open.webp`), and the thing itself (`<name>-<part>.webp`), which lies
  over the hole until it opens. So the hole and the photograph are one picture, moved by one transform: they can't drift apart.
*/

/** The blanket, in three pieces: at the volunteer's left, between their legs, and at their right. The volunteer stays before it. */
export const BLANKET = {
  photo: 'photos/seva/moment-blanket.jpg',
  size: [1600, 1067],
  holes: [
    [[362, 337], [372, 352], [400, 364], [450, 380], [500, 397], [550, 415], [600, 441], [652, 470], [668, 484], [663, 503], [656, 540], [653, 580], [651, 630], [648, 645], [648, 672], [656, 690], [658, 715], [663, 750], [668, 780], [682, 806], [677, 818], [676, 838], [655, 872], [645, 880], [628, 885], [590, 885], [540, 888], [500, 889], [470, 884], [430, 887], [400, 886], [365, 893], [340, 898], [312, 906], [303, 905], [310, 870], [316, 835], [312, 800], [310, 760], [308, 640], [308, 598], [318, 560], [332, 495], [343, 440], [352, 385], [357, 350]],
    [[735, 556], [738, 600], [738, 650], [735, 690], [740, 725], [748, 760], [752, 800], [751, 826], [743, 838], [732, 815], [727, 790], [726, 760], [719, 715], [714, 690], [712, 650], [717, 600], [728, 566]],
    [[779, 534], [800, 553], [806, 561], [829, 600], [853, 645], [878, 690], [903, 738], [925, 778], [936, 795], [932, 812], [920, 840], [910, 862], [900, 872], [880, 880], [862, 885], [845, 881], [825, 873], [800, 874], [770, 880], [752, 885], [751, 850], [757, 800], [757, 750], [757, 690], [762, 670], [760, 650], [765, 620], [770, 590], [775, 560]],
  ],
};

/** The roof: four of its eight sides are seen, each folds outwards on its own eave (`hinge`), and its small upper roof lifts off. */
const [LEFT, FRONT_LEFT, FRONT, FRONT_RIGHT, RIGHT] = [[905, 893], [942, 1140], [1590, 1314], [2109, 1130], [2010, 894]];
const [TOP_LEFT, TOP_FRONT_LEFT, TOP_FRONT, TOP_FRONT_RIGHT, TOP_RIGHT] = [[1290, 694], [1336, 734], [1482, 742], [1606, 729], [1656, 699]];
export const ROOF = {
  photo: 'photos/ashram-hall.jpg',
  size: [2560, 1707],
  // Its middle, at the height of the eaves (worked out from the five corners one sees, which are those of a regular octagon), and its peak
  middle: [1469, 895],
  peak: [1455, 604],
  sides: [
    { name: 'left', hinge: [LEFT, FRONT_LEFT], shape: [LEFT, FRONT_LEFT, TOP_FRONT_LEFT, [1310, 712], TOP_LEFT] },
    { name: 'front-left', hinge: [FRONT_LEFT, FRONT], shape: [FRONT_LEFT, FRONT, TOP_FRONT, TOP_FRONT_LEFT] },
    { name: 'front-right', hinge: [FRONT, FRONT_RIGHT], shape: [FRONT, FRONT_RIGHT, TOP_FRONT_RIGHT, TOP_FRONT] },
    { name: 'right', hinge: [FRONT_RIGHT, RIGHT], shape: [FRONT_RIGHT, RIGHT, TOP_RIGHT, TOP_FRONT_RIGHT] },
  ],
  top: [[1234, 646], [1300, 604], [1400, 542], [1474, 497], [1482, 497], [1560, 546], [1640, 598], [1708, 638], [1700, 680], [1660, 702], [1640, 712], [1606, 731], [1560, 738], [1482, 744], [1400, 740], [1336, 736], [1310, 714], [1288, 696], [1260, 668]],
};

/** The framed photograph over the books, and what of it is open. */
export const SHELF = { photo: 'photos/books-by-lamplight.jpg', size: [2560, 1707], picture: [[1098, 283], [1447, 283], [1435, 543], [1088, 540]] };

/** The flame at the night's fire, without the small tongue at its side. `middle`: what it opens round, in its heart. */
export const FLAME = {
  size: [768, 768],
  middle: [322, 632],
  shape: [[322, 452], [331, 462], [338, 480], [345, 500], [351, 516], [354, 532], [357, 546], [364, 556], [371, 572], [371, 590], [368, 615], [364, 645], [361, 675], [353, 694], [350, 715], [350, 768], [240, 768], [249, 745], [257, 722], [266, 704], [277, 684], [274, 660], [272, 635], [273, 615], [280, 600], [287, 578], [297, 560], [300, 540], [300, 515], [298, 495], [299, 478], [312, 468]],
};
/** Its glow goes this far round it, in the same pixels. */
export const GLOW = 56;
