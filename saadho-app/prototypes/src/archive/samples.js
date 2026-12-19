/* Prototype: what the gallery's exhibits are drawn with (ArchivePage): a section of each kind
   from a real page's content, checked as the page checks it, with the fields put back that only
   designs in the archive read, so each draws as it did when it was under study. Those fields
   left the pages' content when their designs were set aside; their words are kept here. */
import { GOLD_ICONS } from '../assets.js';
import { SECTION_DESIGNS } from '../components/program/sections.js';
import { mahashivratri } from '../pages/program/mahashivratri.js';
import { normalizeProgram } from '../pages/program/programContent.js';
import { panchakshari } from '../pages/program/panchakshari.js';
import { LISTENING, PAINTED_ICONS, TEAL_GOLD_ICONS } from './assets.js';

// The pages a sample is taken from, in the order they are looked through: most designs set
// aside were made with Panchakshari's content
const PAGES = [
  { name: 'Panchakshari', content: normalizeProgram(panchakshari, SECTION_DESIGNS) },
  { name: 'Mahashivratri', content: normalizeProgram(mahashivratri, SECTION_DESIGNS) },
];

/** The program's call, for a section navigator's Join */
export const SAMPLE_CTA = PAGES[0].content.cta;

// Each experience's word in Devanagari (the list's `tag`), by its icon's key
const TAGS = {
  innerPeace: 'शान्ति',
  focus: 'एकाग्रता',
  harmony: 'समरसता',
  releaseKarma: 'कर्म-क्षय',
  devotion: 'भक्ति',
  sattvicFoods: 'सात्विक',
  restfulSleep: 'विश्राम',
};
// Each element's form as the tattva yantras draw it (a syllable's `form`, TattvaForm), by sound
const FORMS = { Na: 'square', Ma: 'crescent', Shi: 'triangle', Va: 'circle', Ya: 'egg' };
// Each batch's word for the hour it sits in, in India (a batch's `tag`): dawn and dusk
const BATCH_TAGS = { hindi: 'उषा', english: 'सन्ध्या' };

const iconKey = (src) => Object.keys(GOLD_ICONS).find((key) => GOLD_ICONS[key] === src);

/** The fields only archived designs of a kind read, put back over a page's section */
const RESTORE = {
  // The folio's opening photograph
  prose: (s) => ({ photo: LISTENING }),
  // The section's emblem (the lotus, opening); each item's word, its painted icon, and its gold
  // as painted on teal (the gold-on-teal designs never drew the lit ones)
  list: (s) => ({
    emblem: 'sadhana',
    items: s.items.map((item) => {
      const key = iconKey(item.gold);
      return key ? { ...item, tag: TAGS[key], painting: PAINTED_ICONS[key], gold: TEAL_GOLD_ICONS[key] } : item;
    }),
  }),
  mantra: (s) => ({ syllables: s.syllables.map((syl) => ({ ...syl, form: FORMS[syl.sound] })) }),
  schedule: (s) => ({ batches: s.batches.map((b) => ({ ...b, tag: BATCH_TAGS[b.id] })) }),
};

/**
 * An exhibit of `kind`: the first section of that kind in the pages, with the fields only
 * archived designs read, as the props a design of the kind takes, its id `id`; and the page
 * it came from. Undefined props when no page has the kind.
 */
export function sectionSample(kind, id) {
  for (const { name, content } of PAGES) {
    const section = content.sections.find((s) => s.kind === kind);
    if (!section) continue;
    const { kind: _kind, design: _design, ...props } = section;
    return { page: name, props: { ...props, ...RESTORE[kind]?.(section), id } };
  }
  return { props: { id } };
}

/** A closing call's exhibit: the first page's, with the days the mala strings as beads and the
    deadline the counting designs follow */
export function closingSample() {
  const { name, content } = PAGES[0];
  return {
    page: name,
    props: { ...content.closing, days: 42, deadline: { on: '2027-01-20', label: 'Registration closes' } },
  };
}
