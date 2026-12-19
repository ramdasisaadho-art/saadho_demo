/*
  Every photo the prototype uses, in one place, and the paintings a page is set over.
  Originals live in ../assests. Web-sized copies (made with ImageMagick) live in
  src/photos and are imported, so Vite fingerprints and serves them efficiently.
  When `src` is null, a labelled placeholder shows where the photo goes.
*/
import gurudevMic from './photos/gurudev-mic.jpg';
import gardenNamaste from './photos/garden-namaste.jpg';
import seekersField from './photos/seekers-field.jpg';
import foldedHands from './photos/folded-hands.jpg';
import portraitMic from './photos/portrait-mic.jpg';
import gardenWalk from './photos/garden-walk.jpg';
import readingRoom from './photos/reading-room.jpg';
import sevaMoment from './photos/seva-moment.jpg';
import lampDesk from './photos/lamp-desk.jpg';
import offering from './photos/offering.jpg';
import ashramShrine from './photos/ashram-shrine.jpg';
import sanghaPainting from './photos/sangha-painting.jpg';
import sevaGift from './photos/seva-gift.jpg';
import ashramAbove from './photos/ashram-above.jpg';
import navPrograms from './photos/nav-sadhana.jpg';
import navTeachings from './photos/nav-wisdom.jpg';
import sampleAvatar from './photos/sample-avatar.jpg';
import abhishekamHero from './photos/abhishekam-hero.jpg';
import lingaGlow from './paintings/linga-glow.png';
import lingaGlowDusk from './paintings/linga-glow-dusk.png';
import lingaGlowViolet from './paintings/linga-glow-violet.png';
import lingaHalo from './paintings/linga-halo.svg';
import ardhanarishvara from './paintings/ardhanarishvara.png';
import tripundraMist from './paintings/tripundra-mist.png';
import tripundraMistDusk from './paintings/tripundra-mist-dusk.png';
import iconInnerPeace from './paintings/icons/inner-peace.svg';
import iconFocus from './paintings/icons/focus.svg';
import iconHarmony from './paintings/icons/harmony-alignment.svg';
import iconReleaseKarma from './paintings/icons/release-karmic-layers.svg';
import iconDevotion from './paintings/icons/devotion.svg';
import iconSattvicFoods from './paintings/icons/sattvic-foods.svg';
import iconRestfulSleep from './paintings/icons/restful-sleep.svg';
import goldInnerPeace from './paintings/gold-icons/inner-peace.svg';
import goldFocus from './paintings/gold-icons/focus.svg';
import goldHarmony from './paintings/gold-icons/harmony-alignment.svg';
import goldReleaseKarma from './paintings/gold-icons/release-karmic-layers.svg';
import goldDevotion from './paintings/gold-icons/devotion.svg';
import goldSattvicFoods from './paintings/gold-icons/sattvic-foods.svg';
import goldRestfulSleep from './paintings/gold-icons/restful-sleep.svg';
import litInnerPeace from './paintings/gold-icons-lit/inner-peace.svg';
import litFocus from './paintings/gold-icons-lit/focus.svg';
import litHarmony from './paintings/gold-icons-lit/harmony-alignment.svg';
import litReleaseKarma from './paintings/gold-icons-lit/release-karmic-layers.svg';
import litDevotion from './paintings/gold-icons-lit/devotion.svg';
import litSattvicFoods from './paintings/gold-icons-lit/sattvic-foods.svg';
import litRestfulSleep from './paintings/gold-icons-lit/restful-sleep.svg';
import tealClouds from './paintings/teal-clouds.webp';
import tealInk from './paintings/teal-ink.webp';

/**
 * A stand-in profile photo for previewing a signed-in person with a picture (?avatar=photo).
 * From assests/33e1a54f… (the seeker in the middle), cropped to her face, 160px square.
 */
export const SAMPLE_AVATAR = sampleAvatar;

export const PHOTOS = {
  // From assests/6-1949-cad0a6b3.jpg (served as-is; it's the first thing people see).
  // The opening: on the right, dissolving into the air, framed on Gurudev
  satsangHero: {
    src: '/6-1949-cad0a6b3.jpg',
    alt: 'Gurudev Sri Anish speaking in an outdoor Satsang, seekers listening',
    position: '24% 22%',
  },
  // From assests/6-4495-d6100073.jpg (the transmission: Gurudev at the microphone by the window)
  transmission: {
    src: gurudevMic,
    alt: 'Gurudev Sri Anish speaking into the microphone in a live Satsang, eyes closed, window light',
    position: '100% 30%',
  },
  // The transmission's three steps, one held scene each
  // From assests/6-2184-235d4f7d.jpg (listening)
  listening: {
    src: portraitMic,
    alt: 'Gurudev speaking into a microphone, eyes closed, wrapped in a shawl against a warm ochre wall',
    position: '50% 18%',
  },
  // From assests/gurudev/6-9950-08ae4a4b.jpg (2560×1707, kept at 85%). The Maha-abhishekam:
  // Gurudev, the copper kalash pouring onto the Shivalinga beside him, seekers standing behind.
  // He stands left of centre, where the hero's words go, so the room's dark is carried on to the
  // photo's left (1000px of the original) and below it (880px), its edges mirrored, blurred and
  // deepened into the night, and its far right (past the kalash, 620px) is cropped (made with
  // ImageMagick). On laptops, where it fills the width, he then stands beside the words and the
  // foot's dark is cropped; on phones, where it fills the height, his face sits in the top third,
  // clear of the words below, with the kalash pouring beside him. Framed from the top (0%), and
  // on the right (92%) where it is wider than the screen, so the kalash stays in
  abhishekam: {
    src: abhishekamHero,
    alt: 'Gurudev Sri Anish at the Maha-abhishekam, eyes closed, a copper kalash pouring water onto the Shivalinga beside him',
    position: '92% 0%',
  },
  // From assests/6-7489-71decf61.jpg (receiving)
  receiving: {
    src: foldedHands,
    alt: 'Gurudev with folded hands and eyes closed',
    position: '58% 30%',
  },
  // From assests/6-4407-a2468e21.jpg (transformation)
  transformation: {
    src: gardenWalk,
    alt: 'Gurudev walking among seekers in the green of the ashram garden',
    position: '40% 34%',
  },
  // From assests/6-9481-8ca2c548.jpg (Live Satsangs: held beside the words, open to the right edge)
  liveSatsang: {
    src: gardenNamaste,
    alt: 'Gurudev greeting seekers with folded hands in the ashram garden',
    position: '42% 34%',
  },
  // Satsang is for…: one photo for each person it is for, then everyone
  // From assests/media-and-publishing-20b79afe.jpg
  student: {
    src: readingRoom,
    alt: 'A quiet reading room at the ashram: an open book on a stand, lit by a lamp',
    position: '42% 62%',
  },
  // From assests/moment-8509-d6b46a32.jpg
  parent: {
    src: sevaMoment,
    alt: 'A girl from the village looking up as a seeker hands her a gift, a mother with her child behind',
    position: '60% 36%',
  },
  // From assests/6-9495-ef173563.jpg
  professional: {
    src: lampDesk,
    alt: 'A lamp-lit desk at the ashram, with photographs of Gurudev and his books',
    position: '46% 44%',
  },
  // From assests/6-9347-b652edae.jpg
  uncertain: {
    src: offering,
    alt: 'A seeker tying offerings of red thread and bells to a tree at the ashram',
    position: '56% 36%',
  },
  // From saadho-animations/assests/saadho-ashram-328192d1.jpg
  sadhak: {
    src: ashramShrine,
    alt: 'The shrine at the ashram, garlanded with marigolds, before the Satsang hall',
    position: '50% 56%',
  },
  // From assests/33e1a54f… (everyone)
  everyone: {
    src: seekersField,
    alt: 'Three seekers smiling together in a green field',
    position: '56% 34%',
  },
  // Beside the voices: moments of the ashram's life
  // From assests/sangha-gallery-g2-af2fb45c.jpg
  sangha: {
    src: sanghaPainting,
    alt: 'Seekers at the ashram, side by side on a bright rug, painting long white cloths together',
    position: '32% 50%',
  },
  // From assests/hero-8507-b0dc5612.jpg
  seva: {
    src: sevaGift,
    alt: 'A girl from the village, smiling, holding a gift from the Sangha',
    position: '40% 36%',
  },
  // From saadho-animations/assests/ashram-0e470cc8.jpg
  ashram: {
    src: ashramAbove,
    alt: 'The Satsang hall of the ashram, seen from above among the trees',
    position: '52% 55%',
  },
  // From assests/6-7489-71decf61.jpg (the invitation to join: a welcome)
  join: {
    src: foldedHands,
    alt: 'Gurudev with folded hands and eyes closed, in greeting',
    position: '62% 40%',
    focus: '56% 34%',
  },
};

/**
 * The photo of each header section that has a panel, resting on the right of it (a wide
 * band), keyed like the section. A section without pages is a plain link and needs none.
 * position: how the photo is framed in that band.
 * focus: where colour starts to bloom within the band (the person's face).
 */
export const NAV_PHOTOS = {
  // 6-7489
  programs: { src: navPrograms, alt: 'Gurudev with folded hands, eyes closed', position: '50% 30%', focus: '56% 45%' },
  // media-and-publishing
  teachings: { src: navTeachings, alt: 'Books by Gurudev, an open book on a stand, lamp light', position: '40% 65%', focus: '50% 60%' },
};

/**
 * Paintings a passage or a step may be set over (its `backdrop`): decorative, so no alt. Each
 * has its subject at its centre, or where its `focus` says (`x% y%` of the painting).
 */
export const PAINTINGS = {
  // Prototype: a Shivalinga glowing in the dark, in watercolour, its halo and the gold at its
  // foot (src/paintings/linga-glow.png, 1671×941). A PNG to judge on the page before it is
  // drawn as an SVG
  lingaGlow: { src: lingaGlow },
  // Prototype: the same Shivalinga for the Dusk theme, in watercolour on a slate night: a warm
  // mist around it, its ring of gold and the lamp-lit stone (src/paintings/linga-glow-dusk.png,
  // 1376×768). Painted to lingaGlow's composition, its subject centred at about the same size,
  // so it takes its place under that theme (pages/program/study.js THEME_PAINTINGS)
  lingaGlowDusk: { src: lingaGlowDusk },
  // The same Shivalinga repainted on Mahashivratri's violet night: its ring of gold, the gold
  // mist at its foot and a plum sky all round (src/paintings/linga-glow-violet.png, 1679×937,
  // from ../assests/paintings/mahashivratri). This page's own painting, under its own key so
  // the shrine and theme studies, which find the Shivalinga by lingaGlow's src, leave it alone.
  // Its subject sits a little below centre, halo to foot
  lingaGlowViolet: { src: lingaGlowViolet, focus: '50% 53.5%' },
  // A Shivalinga on paper, in watercolour: its thin ring of gold, the three bands and the
  // sindoor, the gold pool at its foot, with its paper all round to fade into the page's
  // (src/paintings/linga-halo.svg, a vector trace of the painting)
  lingaHalo: { src: lingaHalo, width: 1612, height: 976 },
  // Prototype: Ardhanarishvara, Shiva and Shakti as one figure, in watercolour: his half in
  // blue-grey night mist under the crescent moon, hers in warm orange light, a fine ring of
  // halo round their head and clouds all about, on a slate night
  // (src/paintings/ardhanarishvara.png, 1672×941, from ../assests/paintings). A study in the
  // Shivalinga's place (pages/program/study.js SHRINES). Its subject, halo to chin, is high in
  // the painting, the figure's flowing hair and the clouds below it
  ardhanarishvara: { src: ardhanarishvara, focus: '50% 35.5%' },
  // Prototype: the tripundra, Shiva's three bands of ash with the bindu, glowing gold in a
  // smoky brown mist over dark clouds (src/paintings/tripundra-mist.png, 1672×941). Its
  // subject is high in the painting, the clouds below it; its edges are the night's dark.
  // A PNG to judge on the page before it is drawn as an SVG
  tripundraMist: { src: tripundraMist, focus: '50% 22.8%' },
  // Prototype: the same tripundra for the Dusk theme, glowing gold through dark slate storm
  // clouds (src/paintings/tripundra-mist-dusk.png, 1672×941). Painted to tripundraMist's
  // composition, its subject at the same place and size and its edges the slate night, so it
  // takes that one's place under that theme (pages/program/study.js THEME_PAINTINGS)
  tripundraMistDusk: { src: tripundraMistDusk, focus: '50% 22.9%' },
};

/**
 * Small paintings an item may be drawn with in place of its brush emblem (a list item's
 * `painting`): the client's icons in watercolour and gold, traced as vectors, each its figure
 * in a glow of its own on transparency, in a square (src/paintings/icons). Decorative.
 */
export const PAINTED_ICONS = {
  innerPeace: iconInnerPeace,
  focus: iconFocus,
  harmony: iconHarmony,
  releaseKarma: iconReleaseKarma,
  devotion: iconDevotion,
  sattvicFoods: iconSattvicFoods,
  restfulSleep: iconRestfulSleep,
};

/**
 * The client's icons brushed in gold on teal, traced as vectors (src/paintings/gold-icons, by
 * scripts/trace-gold-icons.py), which an item may be drawn with in place of its brush emblem
 * (a list item's `gold`): the paint alone on transparency, no glow, so they sit on the teal
 * ground they were painted on (GROUNDS.tealClouds) and a design lights them as it likes. Each
 * is drawn on one artboard, 6 : 5, centred across it and standing on one baseline, so a row
 * of them lines up. Decorative.
 */
export const GOLD_ICONS = {
  // A meditating figure, hands joined, on the waves
  innerPeace: goldInnerPeace,
  // A circle and the point at its centre
  focus: goldFocus,
  // Stones balanced one on another
  harmony: goldHarmony,
  // A web coming apart into specks of gold
  releaseKarma: goldReleaseKarma,
  // Hands joined in prayer
  devotion: goldDevotion,
  // A bowl, leaves rising from it
  sattvicFoods: goldSattvicFoods,
  // A crescent moon and a star over the waves
  restfulSleep: goldRestfulSleep,
};

/**
 * Prototype: the same icons lit, in the amber of the client's grid repainted as if it gave off
 * light (src/paintings/gold-icons-lit, by scripts/trace-gold-icons.py from
 * ../assests/gold-icons/wellness-icons-lit.png): the same artboard and strokes, so either set
 * stands in for the other. The paint only; its glow is the page's. A study of the carousel
 * (pages/program/study.js, ?list=gold-lit); if it is chosen, these become GOLD_ICONS.
 */
export const GOLD_ICONS_LIT = {
  innerPeace: litInnerPeace,
  focus: litFocus,
  harmony: litHarmony,
  releaseKarma: litReleaseKarma,
  devotion: litDevotion,
  sattvicFoods: litSattvicFoods,
  restfulSleep: litRestfulSleep,
};

/**
 * Textures a section may be laid on in place of its flat colour (program/Section's `ground`),
 * each seamless across so it repeats on a wide screen. Decorative.
 */
export const GROUNDS = {
  // Prototype: the client's teal, clouded like wet paper, the ground the gold icons were
  // painted on (src/paintings/teal-clouds.webp, 1688×768, from ../assests/grounds by
  // scripts/build-ground.py)
  tealClouds: tealClouds,
  // The same, deepened to the ink teal of the client's mockup of the list and quieted, a still
  // dark for the words (src/paintings/teal-ink.webp, by the same script)
  tealInk: tealInk,
};
