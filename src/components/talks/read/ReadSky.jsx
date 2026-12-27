import { useFetched } from '#lib/useFetched.js';
import { Doored } from './Doored.jsx';

const importSheet = () => import('./sheet/SkySheet.jsx');

/** Reading what is said, the page's own way: a door under what the talk is about, and one sentence at a time in the open sky
    over the footer's valley (sheet/SkySheet.jsx), whose code comes as a hand comes near. Given: README.md */
export function ReadSky(given) {
  const [Sheet, fetchSheet] = useFetched(importSheet);
  return <Doored Sheet={Sheet} fetch={fetchSheet} {...given} />;
}

/** It has a door, which another design of the page may put where it likes (../about/README.md). */
ReadSky.hasDoor = true;
