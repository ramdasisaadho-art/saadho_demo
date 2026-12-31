import { parse } from 'yaml';
import list from '/assets/images.yaml?raw';

const about = parse(list);
// In the playground the page itself runs in the browser. Vite supplies the source and dimensions.
const files = import.meta.glob([
  '/assets/paintings/{dana-in-hand,dana-on-water,seva-sea}.webp',
  '/assets/photos/{ashram-courtyard,ashram-hall,receiving,pouring,garden-satsang}.jpg',
  '/assets/photos/glimpses/bliss.jpg',
  '/assets/photos/seva/{winter-smile,winter-caps,winter-socks,seva-cloth,seva-walkers,seva-field,seva-meal-row,seva-tree}.jpg',
  '/assets/photos/sangha/{greeting,eyes-closed,tilak,embrace,night-walk,elder-greeting,fire-circle,food-seva,open-arms}.jpg',
], { eager: true, import: 'default' });

export function picture(name, crop) {
  const { file, alt, position } = about[name];
  const { src, width, height } = files[`/assets/${file}`];
  return { name, src, width, height, alt, position: crop ?? position };
}

export const day = picture('dana-in-hand');
export const night = picture('dana-on-water');

export const scenes = {
  winter: { small: picture('seva-walkers'), large: picture('winter-smile') },
  annadanam: { small: picture('seva-meal-row'), large: picture('food-seva', '50% 53%') },
  ashram: { small: picture('sangha-greeting'), large: picture('ashram-hall') },
  monthly: { small: picture('seva-tree'), large: picture('seva-cloth') },
};

export const meanings = [
  picture('pouring', '45% 36%'),
  picture('sangha-elder-greeting', '50% 24%'),
  picture('sangha-tilak', '50% 42%'),
  picture('sangha-embrace'),
];

export const moments = {
  isht: picture('fire-circle'),
  guru: picture('glimpse-bliss', '32% 20%'),
  sadhana: picture('sangha-eyes-closed'),
  sangha: picture('seva-field', '58% 28%'),
  seva: picture('seva-night-walk', '50% 95%'),
};
