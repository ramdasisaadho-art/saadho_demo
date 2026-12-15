/* The registry of a program page's content sections: each kind the content may use, and the
   component that draws it. Every component of a kind takes the same props (the kind's typedef
   in pages/program/panchakshari.js), so a new design for a kind is dropped in here, in place
   of the one before it, and nothing else changes. */
import { ProseBand } from './prose/ProseBand.jsx';
import { ListWords } from './list/ListWords.jsx';
import { MantraMandalaGold } from './mantra/MantraMandalaGold.jsx';
import { StepsPath } from './steps/StepsPath.jsx';
import { ScheduleTimeline } from './schedule/ScheduleTimeline.jsx';
import { FaqAccordion } from './faq/FaqAccordion.jsx';

export const SECTION_KINDS = {
  prose: ProseBand,
  list: ListWords,
  mantra: MantraMandalaGold,
  steps: StepsPath,
  schedule: ScheduleTimeline,
  faq: FaqAccordion,
};
