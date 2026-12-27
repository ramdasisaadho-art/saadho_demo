import { useLayoutEffect } from 'react';
import { showIconDesigns } from '#components/icons/iconDesign.jsx';
import { ClaySeal } from '../talk/ClaySeal.jsx';
import { MotionIcon } from './MotionIcon.jsx';
import { controls, networks } from './motionArt.js';
import { shares } from './marks.js';
import { bullets, invitations } from './questionMarks.js';
import { grounds } from './socialMarks.js';

// Keep each drawing's component identity when another choice changes.
const draw = (drawing, place = 'pen-icon') =>
  function Drawing({ className }) {
    return <MotionIcon {...{ drawing, place, className }} />;
  };
const social = (style) => Object.fromEntries(networks.map((key) => [`social-${key}`, draw(`${style}-${key}`, 'social')]));
const brush = Object.fromEntries(controls.map((key) => [key, draw(key)]));
const marks = { seed: bullets.seed, quotes: bullets.quotes, leaf: bullets.leaf, voice: bullets.voice, dialogue: invitations.dialogue };
const options = (items, slot, place) => Object.fromEntries(Object.entries(items).map(([key, { title }]) => [key, [title, { [slot]: draw(key, place) }]]));

/** Per use, [label, drawings]. Only the reader accepts the older ?read=clay-seal address too. */
export const ICONS = {
  icons: {
    name: 'Arrows and controls',
    about: 'Try the arrows, search, filters, save and close buttons. Hover, focus or tap to see the strokes move.',
    options: {
      brush: [
        'Animated brush',
        {
          ...brush,
          forward: draw('forward', 'icon-arrow'),
          step: draw('step', 'icon-arrow'),
          exit: draw('exit', 'icon-signout'),
          'door-link': draw('link', 'door-sign'),
          copied: draw('tick', 'door-sign'),
        },
      ],
    },
  },
  video: {
    name: 'Play and Theater',
    at: '.film__sign, .theater-sign',
    about: 'Try Play on a video, and the wide Theater button on a card in the Talks list.',
    options: { 'wide-screen': ['Wide screen', { play: draw('play', 'play-icon'), theater: draw('theater') }] },
  },
  reader: {
    name: 'Reader play button',
    at: '.play-ring, .door-button, .theater-sign',
    about: 'Open the transcript or Theater. The seal follows playback and marks your place in gold.',
    options: { 'clay-seal': ['Clay seal', { reader: ClaySeal }] },
  },
  share: {
    name: 'Share',
    at: '.talk-tools, .sentence__share, .reading-sky__share',
    about: 'Beside a talk and its sentences. In the list, open Theater to see it.',
    options: options({ ...shares, send: { title: 'Forward arrow' } }, 'share'),
  },
  questions: {
    name: 'Question markers',
    at: '.asked-in-talk, .talk-question, .found-parts__questions, .found-line__flame, .asked-voice__flame',
    options: options(marks, 'question', 'question'),
  },
  invitation: {
    name: 'Ask Gurudev',
    at: '.talk-page__ask',
    options: options(marks, 'invitation', 'invitation'),
  },
  social: {
    name: 'Footer social icons',
    at: '.footer-links__social',
    options: {
      'gold-stroke': [grounds.underline.name, social('underline')],
      'clay-stamp': [grounds.seal.name, social('seal')],
    },
  },
};

/** The footer, navigation, cards and any open panels share the same choices. */
export function useIconChoices(groups) {
  useLayoutEffect(() => {
    const next = {};
    for (const [key, group] of Object.entries(groups)) {
      const option = ICONS[key].options[group.current];
      if (option) Object.assign(next, option[1]);
    }
    showIconDesigns(next);
  }, [groups]);
}
