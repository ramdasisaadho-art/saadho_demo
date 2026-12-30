import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';
import sharp from '/assets/photos/sangha/tilak-near.jpg?url';

/*
  The photograph as a lens sees it, in layers which all lie on the one sharp picture (made by make/make.py):
    sharp       both of them sharp, the leaves behind them soft: the moment in the middle
    her, him    she, and he, going out of focus, a little (5), more (12), all (26: the blur's radius, of the picture's 1707 px). Each lies over the one before
    hand        her hand, which is sharp all the time and lies over all of it
    all         nothing sharp at all, very small: what is seen until the photograph is there
  A place is where a layer lies in the picture, in % of its width and height: [left, top, width, height].
*/
const SOFT = import.meta.glob('./soft/*.webp', { query: '?url', import: 'default', eager: true });
const soft = (name) => SOFT[`./soft/${name}.webp`];

const HERS = [43.351, 31.133, 56.649, 68.867];
const HIS = [0, 21.133, 63.327, 78.867];

export const PICTURE = { src: sharp, width: 1707, height: 2560, alt: parse(told)['sangha-tilak-near'].alt };
export const ALL_SOFT = soft('all');
export const LAYERS = [
  { name: 'her-5', src: soft('her-5'), place: HERS },
  { name: 'her-12', src: soft('her-12'), place: HERS },
  { name: 'her-26', src: soft('her-26'), place: HERS },
  { name: 'him-5', src: soft('him-5'), place: HIS },
  { name: 'him-12', src: soft('him-12'), place: HIS },
  { name: 'him-26', src: soft('him-26'), place: HIS },
  { name: 'hand', src: soft('hand'), place: [49.151, 36.68, 12.537, 16.68] },
];
