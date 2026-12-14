/* The 42 Day Panchakshari Naad Meditation, in the shape the CMS will send (ProgramContent).
   Copy from ref/PNS_1.1 Updated.docx; the page's later sections come from it too. */
import { PHOTOS } from '../../assets.js';

/**
 * @typedef {object} ProgramCta
 * @property {string} label
 * @property {string} href
 *
 * @typedef {object} ProgramFact
 * @property {string} label  for screen readers: what the value is
 * @property {string} value
 * @property {string} [sub]  one quiet line under it
 *
 * @typedef {object} ProgramContent
 * @property {{ photo: { src: string, alt: string, position?: string, positionNarrow?: string },
 *              title: string, lede?: string }} hero
 *   photo.positionNarrow frames it for the stacked layout on phones and tablets
 * @property {ProgramCta} cta          the program's one call, in the hero and at the close
 * @property {string} factsLabel        what the hero's facts are about, for screen readers
 * @property {ProgramFact[]} facts      along the foot of the hero
 * @property {{ text: string, note?: string, cta?: ProgramCta }} closing  the page's last word
 */

// Prototype: the registration flow comes later; this address has no page yet
const cta = { label: 'Join the 42 Day Sankalp', href: '#/programs/panchakshari/register' };

/** @type {ProgramContent} */
export const panchakshari = {
  hero: {
    // The face and folded hands on the right, clear of the words on the left and at the foot
    photo: { ...PHOTOS.receiving, position: '50% 30%', positionNarrow: '56% 30%' },
    title: '42 Day Panchakshari Naad Meditation',
    lede: 'An invitation to Shiva. 30 minutes of Naad meditation each day, preparing your inner self to receive Shiva’s grace on Mahashivratri.',
  },
  cta,
  factsLabel: 'The sadhana at a glance',
  // Prototype: draft copy, pending editorial approval. Short values, so each holds one line in
  // the phone's two columns
  facts: [
    { label: 'Dates', value: '23 Jan – 5 Mar 2027', sub: '42 days before Mahashivratri' },
    { label: 'Daily practice', value: '30 minutes a day', sub: 'Gurudev’s guided audio' },
    { label: 'Where', value: 'Online, worldwide', sub: 'Hindi and English batches' },
    { label: 'Registration', value: 'Until 20 January', sub: 'Registration open' },
  ],
  closing: {
    text: 'Registration is open until 20 January 2027.',
    note: 'The sadhana begins on 23 January 2027, 42 days before Mahashivratri.',
    cta,
  },
};
