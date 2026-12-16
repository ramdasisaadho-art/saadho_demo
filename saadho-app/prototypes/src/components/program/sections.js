/* The registry of a program page's content sections: each kind the content may use, and the
   component that draws it. Every component of a kind takes the same props (the kind's typedef
   in pages/program/panchakshari.js), so a new design for a kind is dropped in here, in place
   of the one before it, and nothing else changes. */
import { ProseNight } from './prose/ProseNight.jsx';
import { ListCarousel } from './list/ListCarousel.jsx';
import { MantraMandala } from './mantra/MantraMandala.jsx';
import { StepsVerses } from './steps/StepsVerses.jsx';
import { ScheduleDays } from './schedule/ScheduleDays.jsx';
import { FaqAsk } from './faq/FaqAsk.jsx';

export const SECTION_KINDS = {
  prose: ProseNight,
  list: ListCarousel,
  mantra: MantraMandala,
  steps: StepsVerses,
  schedule: ScheduleDays,
  faq: FaqAsk,
};
