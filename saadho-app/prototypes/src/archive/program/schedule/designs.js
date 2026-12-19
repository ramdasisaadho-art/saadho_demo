/* Archive: schedule designs set aside, by the name the study knew them by; the gallery (src/archive/ArchivePage) draws each with sample content. */
import { variant } from '../../../lib/variant.js';
import { ScheduleDays } from '../../../components/program/schedule/ScheduleDays.jsx';
import { ScheduleTimeline } from './ScheduleTimeline.jsx';
import { ScheduleRows } from './ScheduleRows.jsx';
import { SchedulePlain } from './SchedulePlain.jsx';
import { ScheduleBand } from './ScheduleBand.jsx';
import { ScheduleSky } from './ScheduleSky.jsx';

export const DESIGNS = {
  // Led by its days, on the night
  days: variant(ScheduleDays, { surface: 'night' }),
  timeline: ScheduleTimeline,
  rows: ScheduleRows,
  plain: SchedulePlain,
  band: ScheduleBand,
  sky: ScheduleSky,
};
