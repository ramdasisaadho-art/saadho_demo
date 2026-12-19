/* The registry of a program page's section designs: each kind the content may use, and its
   designs by name. A section names its design in the content (`design`); a kind's first is its
   default. Every design of a kind takes the same props (the kind's typedef in
   pages/program/programContent.js), so a new design is one more entry here and nothing else
   changes; one set aside moves to its kind in src/archive/program (never imported from here). */
import { variant } from '../../lib/variant.js';
import { ProseShrine } from './prose/ProseShrine.jsx';
import { ListCarousel } from './list/ListCarousel.jsx';
import { MantraMandala } from './mantra/MantraMandala.jsx';
import { StepsVerses } from './steps/StepsVerses.jsx';
import { ScheduleDays } from './schedule/ScheduleDays.jsx';
import { VerseHymn } from './verse/VerseHymn.jsx';
import { VersePillar } from './verse/VersePillar.jsx';
import { VerseChant } from './verse/VerseChant.jsx';
import { ProcessLedger } from './process/ProcessLedger.jsx';
import { ProcessPath } from './process/ProcessPath.jsx';
import { ContributionOffering } from './contribution/ContributionOffering.jsx';
import { ContributionSplit } from './contribution/ContributionSplit.jsx';
import { FaqAsk } from './faq/FaqAsk.jsx';
import { FlowVigil } from './flow/FlowVigil.jsx';
import { RelatedPath } from './related/RelatedPath.jsx';

export const SECTION_DESIGNS = {
  prose: { shrine: ProseShrine },
  // Each experience's icon lit in gold, giving off its glow, in the carousel on the night
  list: { 'gold-lit': variant(ListCarousel, { figure: 'gold', glow: true }) },
  mantra: { mandala: MantraMandala },
  // The verses with the night's painting (the step's backdrop) in the flame's place
  steps: { vibhuti: variant(StepsVerses, { figure: 'painting' }) },
  // Led by its days, on the paper, so the page alternates light and dark after the rhythm's night
  schedule: { 'days-light': variant(ScheduleDays, { surface: 'paper' }) },
  verse: { hymn: VerseHymn, pillar: VersePillar, chant: VerseChant },
  process: { ledger: ProcessLedger, path: ProcessPath },
  contribution: { offering: ContributionOffering, split: ContributionSplit },
  // The questions asked one at a time, on the night or on the sand
  faq: { 'ask-dark': variant(FaqAsk, { surface: 'night' }), ask: FaqAsk },
  flow: { vigil: FlowVigil },
  related: { path: RelatedPath },
};
