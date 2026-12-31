import { useSyncExternalStore } from 'react';
import { followers } from '#lib/followers.js';
import { CHANGED } from '../tasks/waits.js';

const API = '/tasks/api/stills';

/* The small pictures there are (stills.js), { 'play-button/strings': when it was made }; null until that is known. */
let stills = null;
const { follow, tell } = followers();
let isAsked = false;

async function load() {
  isAsked = true;
  // Without the server there are none
  const found = await fetch(API).then((response) => response.json()).then((answer) => answer.stills, () => undefined);
  stills = found ?? stills ?? {};
  tell();
}
import.meta.hot?.on(CHANGED, () => isAsked && load());

function followStills(one) {
  if (!isAsked) load();
  return follow(one);
}

export const useMadeStills = () => useSyncExternalStore(followStills, () => stills);

/** Where the picture of a version is, or nothing where there is none. made: what useMadeStills gives */
export function stillAt(made, piece, version) {
  const when = made?.[`${piece}/${version}`];
  return when && `${API}/${encodeURIComponent(piece)}/${encodeURIComponent(version)}?of=${when}`;
}
