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
import navSatsang from './photos/nav-satsang.jpg';
import navSadhana from './photos/nav-sadhana.jpg';
import navGurudev from './photos/nav-gurudev.jpg';
import navWisdom from './photos/nav-wisdom.jpg';
import navSangha from './photos/nav-sangha.jpg';
import navAbout from './photos/nav-about.jpg';
import navDonate from './photos/nav-donate.jpg';
import sampleAvatar from './photos/sample-avatar.jpg';

/**
 * A stand-in profile photo for previewing a signed-in person with a picture (?avatar=photo).
 * From assests/33e1a54f… (the seeker in the middle), cropped to her face, 160px square.
 */
export const SAMPLE_AVATAR = sampleAvatar;

export const PHOTOS = {
  // From assests/6-1949-cad0a6b3.jpg (served as-is; it's the first thing people see)
  satsangHero: {
    src: '/6-1949-cad0a6b3.jpg',
    alt: 'Gurudev Sri Anish speaking in an outdoor Satsang, seekers listening',
    position: '50% 32%',
  },
  // From assests/6-4495-d6100073.jpg (the transmission: dissolves into the dark section)
  transmission: {
    src: gurudevMic,
    alt: 'Gurudev Sri Anish speaking into the microphone in a live Satsang, eyes closed, window light',
    position: '70% 34%',
  },
  // From assests/6-9481-8ca2c548.jpg (Live Satsangs, framed in an arch)
  liveSatsang: {
    src: gardenNamaste,
    alt: 'Gurudev greeting seekers with folded hands in the ashram garden',
    position: '44% 40%',
    focus: '44% 30%',
  },
  // From assests/33e1a54f… (Satsang is for everyone: printed onto the page, wide)
  everyone: {
    src: seekersField,
    alt: 'Three seekers smiling together in a green field',
    position: '50% 42%',
    focus: '52% 36%',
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
 * One photo per header section, resting on the right of its hover panel (a wide band).
 * position: how the photo is framed in that band.
 * focus: where colour starts to bloom within the band (the person's face).
 */
export const NAV_PHOTOS = {
  // 6-4495 (landscape suits the wide band; the 6-2184 portrait showed only a slice)
  satsang: { src: navSatsang, alt: 'Gurudev speaking into the microphone by the window', position: '60% 35%', focus: '64% 42%' },
  // 6-7489
  sadhana: { src: navSadhana, alt: 'Gurudev with folded hands, eyes closed', position: '50% 30%', focus: '56% 45%' },
  // 6-9481
  gurudev: { src: navGurudev, alt: 'Gurudev greeting seekers with folded hands in the ashram garden', position: '45% 30%', focus: '45% 45%' },
  // media-and-publishing
  wisdom: { src: navWisdom, alt: 'Books by Gurudev, an open book on a stand, lamp light', position: '40% 65%', focus: '50% 60%' },
  // 33e1a54f… (community, in the field)
  sangha: { src: navSangha, alt: 'Three seekers smiling together in a green field', position: '60% 26%', focus: '62% 40%' },
  // 6-4407
  about: { src: navAbout, alt: 'Gurudev standing in the ashram garden', position: '45% 25%', focus: '48% 35%' },
  // hero-8507 (seva: warm clothes being shared). moment-8509 is a second frame of the same moment.
  donate: { src: navDonate, alt: 'A young girl smiling as she receives warm clothes', position: '45% 16%', focus: '46% 45%' },
};
