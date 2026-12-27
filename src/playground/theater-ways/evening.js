/* The valley that goes from day to night. It is a piece of its own just now, and on its way to the talk's page, where another hand
   puts it: it is taken from wherever it stands. */
const [valley] = Object.values(import.meta.glob(['../valley-night/ValleyNight.jsx', '/src/components/talks/read/valley/ValleyNight.jsx'], { eager: true }));
const [grounds] = Object.values(import.meta.glob(['../valley-night/grounds.js', '/src/components/talks/read/valley/grounds.js'], { eager: true }));

export const { ValleyNight } = valley;
/** The dark the painting's night stands on. */
export const NIGHT = grounds.GROUNDS.night;
