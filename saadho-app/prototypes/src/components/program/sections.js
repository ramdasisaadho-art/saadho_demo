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
import { VersePrayer } from './verse/VersePrayer.jsx';
import { ProcessLedger } from './process/ProcessLedger.jsx';
import { ProcessPath } from './process/ProcessPath.jsx';
import { ProcessLine } from './process/ProcessLine.jsx';
import { ProcessRows } from './process/ProcessRows.jsx';
import { ProcessSentence } from './process/ProcessSentence.jsx';
import { ContributionOffering } from './contribution/ContributionOffering.jsx';
import { ContributionSplit } from './contribution/ContributionSplit.jsx';
import { ContributionTerms } from './contribution/ContributionTerms.jsx';
import { ContributionCount } from './contribution/ContributionCount.jsx';
import { ContributionSettled } from './contribution/ContributionSettled.jsx';
import { FaqAsk } from './faq/FaqAsk.jsx';
import { FlowScenes } from './flow/FlowScenes.jsx';
import { RelatedPath } from './related/RelatedPath.jsx';
import { RelatedSankalpa } from './related/RelatedSankalpa.jsx';
import { RelatedPrint } from './related/RelatedPrint.jsx';
import { RelatedMeasure } from './related/RelatedMeasure.jsx';

export const SECTION_DESIGNS = {
  prose: { shrine: ProseShrine },
  // Each experience's icon lit in gold, giving off its glow, in the carousel on the night
  list: { 'gold-lit': variant(ListCarousel, { figure: 'gold', glow: true }) },
  mantra: { mandala: MantraMandala },
  // The verses with the night's painting (the step's backdrop) in the flame's place
  steps: { vibhuti: variant(StepsVerses, { figure: 'painting' }) },
  // Led by its days, on the paper, so the page alternates light and dark after the rhythm's night
  schedule: { 'days-light': variant(ScheduleDays, { surface: 'paper' }) },
  // The poem typeset on the sand, or on the dawn over its painting; centred as a prayer card on
  // the dawn (studies: ?study=1&verse=hymn-dawn, ?study=1&verse=prayer); on a pillar of light;
  // or chanted line by line
  verse: {
    hymn: VerseHymn,
    'hymn-dawn': variant(VerseHymn, { surface: 'dawn' }),
    prayer: VersePrayer,
    pillar: VersePillar,
    chant: VerseChant,
  },
  // Studies: the steps on one line of the brush, as quiet rows, or as one sentence
  // (?study=1&process=line, rows, sentence)
  process: { ledger: ProcessLedger, path: ProcessPath, line: ProcessLine, rows: ProcessRows, sentence: ProcessSentence },
  // Centred, or as an editorial spread; studies (?study=1&contribution=…): the facts side by
  // side under the figure (terms), the figure in a counted mala's guru bead's place (count), or
  // type alone in two columns on one edge (settled)
  contribution: {
    offering: ContributionOffering,
    split: ContributionSplit,
    terms: ContributionTerms,
    count: ContributionCount,
    settled: ContributionSettled,
  },
  // The questions asked one at a time, on the night or on the sand
  faq: { 'ask-dark': variant(FaqAsk, { surface: 'night' }), ask: FaqAsk },
  // The night told in its painted scenes, a painting glowing in the dark by each moment; its
  // dawn a sunrise the reader scrolls through (a study: ?study=1&flow=scenes-rising); or that,
  // with every scene on one side, right of its words (a study: ?study=1&flow=scenes-beside)
  flow: {
    scenes: FlowScenes,
    'scenes-rising': variant(FlowScenes, { sunrise: true }),
    'scenes-beside': variant(FlowScenes, { sunrise: true, layout: 'beside' }),
  },
  // Studies (?study=1&related=…): one centred passage in type, the resolve under the tripundra
  // (sankalpa); the photograph printed on the paper without its card (print); the page told
  // by its name's figure, set large (measure)
  related: { path: RelatedPath, sankalpa: RelatedSankalpa, print: RelatedPrint, measure: RelatedMeasure },
};
