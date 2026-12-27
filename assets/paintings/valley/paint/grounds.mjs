/*
  What each moment of the evening lies on: the page's own ground while it lasts, and the bare paper of its painting. The page's colours are at
  home in src/styles/theme.css, so they are taken from there.
*/
import { readFileSync } from 'node:fs';
import { hex } from './colour.mjs';

const theme = readFileSync(new URL('../../../../src/styles/theme.css', import.meta.url), 'utf8');
const named = (name) => hex(theme.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))[1]);

export const GROUNDS = { day: named('paper-painted'), late: named('valley-late'), rose: named('valley-rose'), violet: named('valley-violet'), night: named('valley-night') };
