/* Prototype: the variants of each section kind under study, by name, and the address
   parameters that choose between them (?mantra=row). Once a design is chosen for a kind, its
   component goes into components/program/sections.js and this file, StudyProgramPage and
   StudySwitcher are deleted, with the route's use of them (src/routes.js). */
import { SECTION_KINDS } from '../../components/program/sections.js';
import { isZone } from '../../lib/viewerZone.js';
import { ProsePlain } from '../../components/program/prose/ProsePlain.jsx';
import { ProseBand } from '../../components/program/prose/ProseBand.jsx';
import { ProseNight } from '../../components/program/prose/ProseNight.jsx';
import { ProseSacred } from '../../components/program/prose/ProseSacred.jsx';
import { ProseLamp } from '../../components/program/prose/ProseLamp.jsx';
import { ListPlain } from '../../components/program/list/ListPlain.jsx';
import { ListLitany } from '../../components/program/list/ListLitany.jsx';
import { ListWords } from '../../components/program/list/ListWords.jsx';
import { ListDeck } from '../../components/program/list/ListDeck.jsx';
import { MantraPlain } from '../../components/program/mantra/MantraPlain.jsx';
import { MantraRow } from '../../components/program/mantra/MantraRow.jsx';
import { MantraLadder } from '../../components/program/mantra/MantraLadder.jsx';
import { MantraMandala } from '../../components/program/mantra/MantraMandala.jsx';
import { MantraMandalaGold } from '../../components/program/mantra/MantraMandalaGold.jsx';
import { StepsPlain } from '../../components/program/steps/StepsPlain.jsx';
import { StepsPath } from '../../components/program/steps/StepsPath.jsx';
import { StepsDays } from '../../components/program/steps/StepsDays.jsx';
import { StepsVerses } from '../../components/program/steps/StepsVerses.jsx';
import { SchedulePlain } from '../../components/program/schedule/SchedulePlain.jsx';
import { ScheduleRows } from '../../components/program/schedule/ScheduleRows.jsx';
import { ScheduleAgenda } from '../../components/program/schedule/ScheduleAgenda.jsx';
import { ScheduleBand } from '../../components/program/schedule/ScheduleBand.jsx';
import { FaqAccordion } from '../../components/program/faq/FaqAccordion.jsx';
import { FaqPlain } from '../../components/program/faq/FaqPlain.jsx';
import { ProgramClosing } from '../../components/program/ProgramClosing.jsx';
import { ClosingMala } from '../../components/program/closing/ClosingMala.jsx';

// The first variant of a kind is its default
export const STUDY = {
  prose: { band: ProseBand, plain: ProsePlain, night: ProseNight, sacred: ProseSacred, lamp: ProseLamp },
  list: { words: ListWords, plain: ListPlain, litany: ListLitany, deck: ListDeck },
  mantra: { 'mandala-gold': MantraMandalaGold, plain: MantraPlain, row: MantraRow, ladder: MantraLadder, mandala: MantraMandala },
  steps: { path: StepsPath, plain: StepsPlain, days: StepsDays, verses: StepsVerses },
  schedule: { rows: ScheduleRows, plain: SchedulePlain, agenda: ScheduleAgenda, band: ScheduleBand },
  faq: { accordion: FaqAccordion, plain: FaqPlain },
};

/** The variant of `kind` that `params` (URLSearchParams) names; an unknown name falls back to the first. */
export function variantOf(kind, params) {
  const names = Object.keys(STUDY[kind] ?? {});
  const asked = params.get(kind);
  return names.includes(asked) ? asked : names[0];
}

/* Prototype: the designs of the page's closing call, which is not a section kind but is chosen
   the same way (?closing=mala). The first is the default, ProgramPage's own. */
export const CLOSINGS = { flame: ProgramClosing, mala: ClosingMala };

/** The closing design `params` names; an unknown name falls back to the first. */
export function closingNameOf(params) {
  const asked = params.get('closing');
  return Object.hasOwn(CLOSINGS, asked) ? asked : Object.keys(CLOSINGS)[0];
}

/** SECTION_KINDS with each kind drawn by the variant `params` names. */
export function studyKinds(params) {
  const kinds = { ...SECTION_KINDS };
  for (const kind of Object.keys(STUDY)) kinds[kind] = STUDY[kind][variantOf(kind, params)];
  return kinds;
}

/* Prototype: turning the section navigator on and off from the address, over what the content
   says (its sectionNav): ?sectionnav=1 on, 0 off, join on with a Join at the bar's end (the
   content's way of enabling one, with its short label). Absent, the content decides. */
export const SECTION_NAV_STATES = { on: '1', off: '0', join: 'join' };

/** `content` with its sectionNav as ?sectionnav= (URLSearchParams `params`) asks. */
export function withSectionNav(content, params) {
  const asked = params.get('sectionnav');
  const own = content.sectionNav && typeof content.sectionNav === 'object' ? content.sectionNav : null;
  if (asked === '0') return { ...content, sectionNav: false };
  if (asked === '1') return { ...content, sectionNav: own ?? true };
  if (asked === 'join') return { ...content, sectionNav: { ...own, join: 'Join' } };
  return content;
}

/* Prototype: the marks either side of the bar's name, to choose between: ?navmark=rules (the
   brush divider's halves) or none. Absent, the content decides. */
export const SECTION_NAV_MARKS = ['rules', 'none'];

/** `content` with its sectionNav's mark as ?navmark= asks (left alone when it is off). */
export function withNavMark(content, params) {
  const mark = params.get('navmark');
  if (!SECTION_NAV_MARKS.includes(mark) || content.sectionNav === false) return content;
  const own = content.sectionNav && typeof content.sectionNav === 'object' ? content.sectionNav : null;
  return { ...content, sectionNav: { ...own, mark } };
}

/* Prototype: the viewer's time zone, over the device's, to see the schedule as a viewer
   elsewhere would: ?tz=America/New_York (any IANA zone; ?tz=Asia/Kolkata for India's). */

/** The zone ?tz= names, or null (the device's own) when it names none Intl knows. */
export function viewerZoneOf(params) {
  const zone = params.get('tz');
  return isZone(zone) ? zone : null;
}
