import { Logo } from '#components/Logo.jsx';
import { WashLogo } from '#nav/header/WashLogo.jsx';
import './piece.css';

const draw = (Face) => ({ go, dark }) => (
  <button className="logo-sample" data-dark={dark} data-ripple={Face === WashLogo} onClick={() => go(dark ? 'paper' : 'night')} type="button">
    <Face />
  </button>
);

export default {
  part: ['every/logo'],
  tab: 'Saadho on scroll',
  names: { wash: 'Gold ripple', fade: 'Plain fade' },
  about: 'Tap the logo to change the background, or scroll past the search field on Talks.',
  notes: {
    wash: 'On the site. The dot moves first. Two small waves follow, and the new color spreads out to the S and the last o behind a rim of gold.',
    fade: 'What the header had before: all the letters change color at once, together with the glass.',
  },
  uses: { wash: '/talks' },
  on: ['paper'],
  plays: ['night', 'paper'],
  states: { night: { dark: true }, paper: { dark: false } },
  ways: [['night', 'paper'], ['paper', 'night']],
  versions: { wash: draw(WashLogo), fade: draw(Logo) },
};
