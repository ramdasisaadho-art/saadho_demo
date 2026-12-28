import { useLayoutEffect } from 'react';
import { ClaySeal } from '../talk/ClaySeal.jsx';
import { boldSet } from './boldSet.js';
import { flame, penDrawings as pen, softArrow, softDoor } from './penDrawings.js';
import { RingSign } from './RingSign.jsx';
import { showIcons } from './showIcons.js';
import { TrackSwitch } from './TrackSwitch.jsx';
import { onGold, questions, sharing } from './studyDrawings.js';

const NETWORKS = Object.keys(onGold);
const { search, narrow, close, down, save, link, tick, again, time, picture } = pen;
/** Each of these drawings behind one name. */
const each = (drawings, name) => Object.fromEntries(Object.entries(drawings).map(([key, drawing]) => [key, [drawing.title, { [name]: drawing }]]));

/**
 * Per use: what it is called, where it is seen, and options, { key in the address: [label, set] }, a set being lines of the site's own list
 * (components/icons/iconSet.js) with other drawings. own: [key, label] of what the site has, where it was picked from here. A set may also hold a component, by the
 * key a part of the page asks for (useIconDesign). Only the reader accepts the older ?read=clay-seal address too.
 */
export const ICONS = {
  icons: {
    name: 'Icon set',
    about: 'Try the bolder brush for small questions, Share, account, quotations, steps and carousels.',
    own: ['brush', 'Animated brush'],
    options: {
      bold: ['Bold brush and clay', boldSet],
      pen: ['Fine pen, as before', { forward: softArrow, step: softArrow, exit: softDoor, search, narrow, close, down, save, link, tick, again, time, picture }],
    },
  },
  video: {
    name: 'Play and Theater',
    at: '.film__sign, .theater-sign',
    about: 'Play on a video, and the wide Theater button on a card in the Talks list.',
    own: ['wide-screen', 'Wide screen'],
    options: { pen: ['Fine pen, as before', { play: pen.play, theater: pen.theater }] },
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
    own: ['bowl', 'Offering'],
    options: { pen: ['Fine pen, as before', { share: pen.share }], ...each(sharing, 'share') },
  },
  questions: {
    name: 'Question markers',
    at: '.asked-in-talk, .talk-question, .found-parts__questions, .found-line__flame, .asked-voice__flame',
    own: ['dialogue', 'Dialogue'],
    options: each({ flame, ...questions }, 'question'),
  },
  invitation: {
    name: 'Ask Gurudev',
    at: '.talk-page__ask',
    own: ['dialogue', 'Dialogue'],
    options: each({ flame, ...questions }, 'invitation'),
  },
  autoload: {
    name: 'Automatic loading',
    at: '.by-self-switch',
    about: 'The switch under the last row of talks. Turn it on to load more as you scroll.',
    own: ['brush', 'Clay and gold'],
    options: { track: ['Plain track, as before', { switch: TrackSwitch }] },
  },
  social: {
    name: 'Footer social icons',
    at: '.footer-links__social',
    own: ['clay-stamp', 'Clay stamp'],
    options: {
      ring: ['Fine ring, as before', Object.fromEntries(NETWORKS.map((name) => [name, RingSign]))],
      'gold-stroke': ['Gold stroke', onGold],
    },
  },
};

/** The footer, navigation, cards and any open panels share the same choices. */
export function useIconChoices(groups) {
  useLayoutEffect(() => {
    showIcons(Object.assign({}, ...Object.entries(groups).map(([key, { current }]) => ICONS[key].options[current]?.[1])));
  }, [groups]);
}
