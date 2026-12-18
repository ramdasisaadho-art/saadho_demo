import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { ViewerZoneContext } from '../../lib/viewerZone.js';
import { WatercolorContext } from '../../components/watercolor/useWatercolor.js';
import { ProgramPage } from './ProgramPage.jsx';
import { StudySwitcher } from './StudySwitcher.jsx';
import { CLOSINGS, MENU_ICONS, ORIGINAL_THEME, PLAIN_TABBAR, SHRINES, closingNameOf, heroLookOf, menuIconOf, shrineOf, studyKinds, tabbarLookOf, themeOf, viewerZoneOf, withNavMark, withSectionNav, withShrine, withThemePaintings } from './study.js';
import { watercolorOf } from './watercolorStudy.js';
import './theme-studies.css';
// After the themes, so a chosen shrine painting's night wins over the theme's
import './shrine-studies.css';

/**
 * Prototype: the program page with each section kind drawn by the variant the address names
 * (?mantra=row), the closing call by the design ?closing= names, the hero in the look ?hero=
 * names (heroLookOf), and with ?study=1 a switcher to
 * try them (StudySwitcher). The section
 * navigator follows ?sectionnav= and ?navmark= over the content (withSectionNav, withNavMark), and
 * ?tz= sets the viewer's time zone, to preview the schedule's times elsewhere (viewerZoneOf). ?wash= turns on
 * the page's gentle watercolour washes and ?mountains= the bolder mountains of the designs it
 * names (watercolorOf). ?theme= dresses the whole site, header and footer too, in one of the
 * colour themes under study (themeOf, theme-studies.css), with the paintings it has repainted
 * in place of the content's (withThemePaintings). ?shrine= sets the passage's shrine over
 * another painting in the Shivalinga's place (shrineOf, withShrine), with its own night
 * (shrine-studies.css), and ?tabbar= draws the phone bottom
 * bar in one of its looks under study (tabbarLookOf, tabbar-looks.css), and ?menuicon= its
 * painted looks' Menu in one of its drawings under study (menuIconOf). The route uses this in
 * place of ProgramPage (src/routes.js); ProgramPage knows nothing of it.
 */
export function StudyProgramPage({ content }) {
  const [search, setSearch] = useState(() => window.location.search);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const kinds = useMemo(() => studyKinds(params), [params]);
  const theme = themeOf(params);
  const shrine = shrineOf(params);
  // The shrine's painting is chosen before the theme repaints, so a chosen painting is not repainted
  const shown = useMemo(
    () => withThemePaintings(withShrine(withNavMark(withSectionNav(content, params), params), shrine), theme),
    [content, params, shrine, theme],
  );
  const watercolor = useMemo(() => watercolorOf(params), [params]);
  const tabbarLook = tabbarLookOf(params);
  const menuIcon = menuIconOf(params);

  // The theme is on <html>, so everything outside the page (header, footer, menus) wears it.
  // Before paint, so a chosen theme never flashes the default first; gone with the page.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === ORIGINAL_THEME) delete root.dataset.theme;
    else root.dataset.theme = theme;
    return () => delete root.dataset.theme;
  }, [theme]);

  // The chosen shrine painting's night, on <html> beside the theme it wins over; gone with the page
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (SHRINES[shrine]) root.dataset.shrine = shrine;
    return () => delete root.dataset.shrine;
  }, [shrine]);

  // The bottom bar's look, on <html> too (the bar is the app's, not the page's). Kept as you
  // follow the bar to another page, to see the look with another of its tabs current.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (tabbarLook === PLAIN_TABBAR) delete root.dataset.tabbar;
    else root.dataset.tabbar = tabbarLook;
  }, [tabbarLook]);

  // Its Menu's drawing, kept the same way; the first, the default, sets nothing
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (menuIcon === MENU_ICONS[0]) delete root.dataset.menuIcon;
    else root.dataset.menuIcon = menuIcon;
  }, [menuIcon]);

  // Keep the address in step with the choice, without a new history entry and with the
  // hash route (which page this is) left as it is
  const choose = useCallback((kind, variant) => {
    const url = new URL(window.location.href);
    url.searchParams.set(kind, variant);
    window.history.replaceState(window.history.state, '', url);
    setSearch(url.search);
  }, []);

  return (
    <ViewerZoneContext.Provider value={viewerZoneOf(params)}>
      <WatercolorContext.Provider value={watercolor}>
        <ProgramPage content={shown} sections={kinds} Closing={CLOSINGS[closingNameOf(params)]} heroLook={heroLookOf(params)} />
      </WatercolorContext.Provider>
      {params.get('study') === '1' && <StudySwitcher content={content} params={params} onChoose={choose} />}
    </ViewerZoneContext.Provider>
  );
}
