/* Archive: steps designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { StepsVerses } from '../../../components/program/steps/StepsVerses.jsx';
import { StepsPath } from './StepsPath.jsx';
import { StepsPlain } from './StepsPlain.jsx';
import { StepsDays } from './StepsDays.jsx';
import { StepsAlmanac } from './StepsAlmanac.jsx';
import { StepsRibbons } from './StepsRibbons.jsx';
import { StepsDusk } from './StepsDusk.jsx';
import { StepsChapters } from './StepsChapters.jsx';

export const DESIGNS = {
  // The verses with the flame (the last step's marker) at the head of the night
  verses: variant(StepsVerses, { figure: 'mark' }),
  path: StepsPath,
  plain: StepsPlain,
  days: StepsDays,
  almanac: StepsAlmanac,
  ribbons: StepsRibbons,
  dusk: StepsDusk,
  chapters: StepsChapters,
};
