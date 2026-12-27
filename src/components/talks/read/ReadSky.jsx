import { useFetched } from '#lib/useFetched.js';
import { Doored } from './Doored.jsx';

const importSheet = () => import('./sheet/FlowSheet.jsx');

/** Reading what is said, the page's own way: a door under what the talk is about, and the film with his words running by in the
    open sky over the footer's valley (sheet/FlowSheet.jsx), whose code comes as a hand comes near. Given: README.md */
export function ReadSky(given) {
  const [Sheet, fetchSheet] = useFetched(importSheet);
  return <Doored Sheet={Sheet} fetch={fetchSheet} {...given} />;
}

/** It has a door, which another design of the page may put where it likes (../about/README.md). */
ReadSky.hasDoor = true;
