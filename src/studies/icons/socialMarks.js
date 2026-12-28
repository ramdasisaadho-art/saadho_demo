import { print } from '#components/icons/brushDrawings.js';

// What the networks' signs may lie on. The signs themselves: components/icons/brushDrawings.js.
export const grounds = {
  ring: { name: 'Fine ring' },
  ink: { name: 'Bare brush' },
  circle: {
    name: 'Open circle',
    path: 'M29 4C13-3 -3 17 6 28L4 24C10 41 34 38 36 22L36 26 37 16Q43 39 18 39L22 38C-4 39 -7 1 18 1L15 2Q22 0 29 4ZM3 12Q-2 24 9 33Q-1 24 3 12ZM25 36Q35 32 35 21Q36 33 25 36Z',
    light: 'M30 7Q30 3 34 4C38 6 33 12 30 7Z',
  },
  underline: {
    name: 'Gold stroke',
    path: 'M3 35Q18 29.6 36 34.1L27 34 38 36Q15 34 3 35Z',
    light: 'M5 36L25 34.6 29 36Q17.4 35.8 5 36Z',
  },
  wash: {
    name: 'Ochre wash',
    path: 'M2 12L10 4 9 6Q20-3 32 5L30 5Q41 12 37 27L37 22Q36 34 24 37L28 34C11 42 -1 30 2 14L5 11Z',
    light: 'M3 23Q7 39 28 33Q10 42 3 23ZM6 11Q14 1 25 5L16 3Q10 4 6 11Z',
  },
  seal: {
    name: 'Clay stamp',
    // The site's own
    ...print,
  },
};
