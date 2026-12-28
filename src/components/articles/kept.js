import { useSyncExternalStore } from 'react';
import { stored, turned } from '#lib/stored.js';

/* What this device remembers of the articles: { saved: [<slug>, …] }, those put by for later. The talks' own: components/talks/kept.js. */
const NOTHING = { saved: [] };
const own = stored('saadho-articles', (found) => ({ ...NOTHING, ...found }));

/** What is remembered, as it changes; nothing in the built page. pick(kept): the part one asks for. */
export const useKept = (pick) => useSyncExternalStore(own.follow, () => pick(own.read()), () => pick(NOTHING));

/** Saves an article for later, or takes it off the list again. */
export const save = (slug) => own.write({ ...own.read(), saved: turned(own.read().saved, slug) });
