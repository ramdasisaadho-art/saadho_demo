import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { CLOSING_DESIGNS, SECTION_DESIGNS } from '../components/program/sections.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { ViewerZoneContext } from '../lib/viewerZone.js';
import { ProgramPage } from '../pages/program/ProgramPage.jsx';
import { normalizeProgram } from '../pages/program/programContent.js';
import { StudySwitcher } from './StudySwitcher.jsx';
import {
  DAYBREAKS,
  SHRINES,
  THEMES,
  TRAYS,
  chooseTray,
  daybreakOf,
  hasDaybreak,
  isShrineSection,
  shownTray,
  shrineOf,
  themeOf,
  viewerZoneOf,
  withDaybreak,
  withDesigns,
  withShrine,
  withThemePaintings,
} from './study.js';
import './theme-studies.css';
// After the themes, so a chosen shrine painting's night wins over the theme's
import './shrine-studies.css';

/**
 * Prototype: a program page with its content's choices tried over from the address (study.js):
 * a section kind in another of its designs (?faq=ask), the closing call in another of its
 * (?closing=), the whole site in another colour theme
 * (?theme=), the theme's repaintings of the content's paintings (withThemePaintings), the
 * passage's shrine over another painting with its own night (?shrine=, shrine-studies.css),
 * the night's flow with its daybreak apart from the sunrise, together with it, or off
 * (?daybreak=) and the viewer's time zone (?tz=). With ?study=1 a switcher tries them
 * (StudySwitcher): one row for the theme, one for the bottom bar's card of pages (?tray=,
 * on <html data-tray>, which the bar follows at once), one for the shrine where the page has one, one per
 * section kind on the page that has more than one design, and the daybreak's after the flow's
 * where the page has one, then the closing call's. The routes draw program pages with this in place of ProgramPage
 * (src/routes.js); ProgramPage knows nothing of it.
 */
export function StudyProgramPage({ content }) {
  const [search, setSearch] = useState(() => window.location.search);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const theme = themeOf(params, content.theme);
  const shrine = shrineOf(params);
  const daybreak = daybreakOf(params);
  // The shrine's painting is chosen before the theme repaints, so a chosen painting is not repainted
  const shown = useMemo(
    () => ({ ...withThemePaintings(withShrine(withDaybreak(withDesigns(content, params), daybreak), shrine), theme), theme }),
    [content, params, shrine, theme, daybreak],
  );

  // The chosen shrine painting's night, on <html> beside the theme it wins over; gone with the
  // page. Only where the page has the Shivalinga's passage, so it never paints another page's night.
  const hasShrine = useMemo(() => Array.isArray(content.sections) && content.sections.some(isShrineSection), [content]);
  useLayoutEffect(() => {
    if (!hasShrine || !SHRINES[shrine]) return;
    const root = document.documentElement;
    root.dataset.shrine = shrine;
    return () => delete root.dataset.shrine;
  }, [hasShrine, shrine]);

  // Keep the address in step with the choice, without a new history entry and with the
  // hash route (which page this is) left as it is
  const choose = useCallback((key, value) => {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    window.history.replaceState(window.history.state, '', url);
    setSearch(url.search);
  }, []);

  // The bar's card: on <html>, for the bar to follow; this keeps the switcher's row in step
  const [tray, setTray] = useState(shownTray);
  const pickTray = useCallback((name) => {
    chooseTray(name);
    setTray(name);
  }, []);

  const studying = params.get('study') === '1';
  const rows = useMemo(
    () => (studying ? studyRows(content, shown, { theme, shrine, hasShrine, daybreak, tray }, choose, pickTray) : []),
    [studying, content, shown, theme, shrine, hasShrine, daybreak, tray, choose, pickTray],
  );

  return (
    <ViewerZoneContext.Provider value={viewerZoneOf(params)}>
      <ProgramPage content={shown} />
      {studying && <StudySwitcher label="Study" rows={rows} />}
    </ViewerZoneContext.Provider>
  );
}

const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
// The closing call has no id of its own: it is the end of the page's main, just before the footer
const scrollToEnd = () => document.getElementById('main')?.scrollIntoView({ behavior: scrollBehavior(), block: 'end' });

/** The switcher's rows: the theme, the bar's card, the shrine, then the first section of each
    kind, in page order, the flow's followed by its daybreak's, then the closing call. */
function studyRows(content, shown, { theme, shrine, hasShrine, daybreak, tray }, choose, pickTray) {
  const rows = [
    { key: 'theme', label: 'Theme', choices: THEMES, current: theme, onChoose: (name) => choose('theme', name) },
    { key: 'tray', label: 'Bar card', choices: TRAYS, current: tray, onChoose: pickTray },
  ];
  if (hasShrine) {
    // The passage set over the Shivalinga, found before the shrine's painting replaces it
    const at = normalizeProgram(content, SECTION_DESIGNS, CLOSING_DESIGNS).sections.find(isShrineSection)?.id;
    rows.push({
      key: 'shrine',
      label: 'Shrine',
      choices: Object.keys(SHRINES),
      current: shrine,
      onChoose: (name) => choose('shrine', name),
      onLabel: at && (() => scrollTo(at)),
    });
  }
  const seen = new Set();
  const page = normalizeProgram(shown, SECTION_DESIGNS, CLOSING_DESIGNS);
  for (const s of page.sections) {
    if (seen.has(s.kind)) continue;
    seen.add(s.kind);
    rows.push({
      key: s.kind,
      label: s.kind,
      choices: Object.keys(SECTION_DESIGNS[s.kind]),
      current: s.design,
      onChoose: (name) => choose(s.kind, name),
      onLabel: () => scrollTo(s.id),
    });
    if (s.kind === 'flow' && hasDaybreak(content)) {
      rows.push({
        key: 'daybreak',
        label: 'Daybreak',
        choices: DAYBREAKS,
        current: daybreak,
        onChoose: (name) => choose('daybreak', name),
        onLabel: () => scrollTo(s.id),
      });
    }
  }
  if (page.closing) {
    rows.push({
      key: 'closing',
      label: 'closing',
      choices: Object.keys(CLOSING_DESIGNS),
      current: page.closing.design,
      onChoose: (name) => choose('closing', name),
      onLabel: scrollToEnd,
    });
  }
  return rows;
}
