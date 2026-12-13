/*
  Every photo the prototype uses, in one place.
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
