import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { BAR_LOOK } from '../components/nav/tabbar/barLook.js';
import { usePageTheme } from '../lib/pageTheme.js';
import { jumpToSection } from '../lib/sectionJump.js';
// The study's switcher, and its themes to compare against: the archive leans on the study layer,
// so a study folded away keeps StudySwitcher and moves its themes' list here
import { StudySwitcher } from '../study/StudySwitcher.jsx';
import { THEMES } from '../study/study.js';
import { ExhibitBoundary } from './ExhibitBoundary.jsx';
import { archive as c } from './content.js';
import {
  ARCHIVED_BAR_LOOKS,
  ARCHIVED_CLOSINGS,
  ARCHIVED_MENU_ICONS,
  ARCHIVED_SECTIONS,
  ARCHIVED_THEMES,
} from './designs.js';
import { HimalayaFooter } from './footer/HimalayaFooter.jsx';
import { SectionNav } from './nav/section/SectionNav.jsx';
import { toSectionNav } from './nav/section/sectionNavContent.js';
import { SAMPLE_CTA, closingSample, sectionSample } from './samples.js';
import '../study/theme-studies.css';
import './themes.css';
import './nav/tabbar-looks.css';
import './nav/menu-icons.css';
import './archive-page.css';

// The Menu's live drawing, which puts nothing on <html>
const LIVE_MENU_ICON = 'logo-waves';
const NAV_STATES = ['off', 'on', 'join'];
const NAV_MARKS = ['rules', 'none'];

const chapterId = (key) => `archive-${key}`;

// The chapters: each section kind's archived designs, then the closing calls, then the footers.
// sample(id): what an exhibit is drawn with, { page?, props }; a section takes `id` as its own
const CHAPTERS = [
  ...Object.entries(ARCHIVED_SECTIONS).map(([kind, designs]) => ({ key: kind, designs, sample: (id) => sectionSample(kind, id) })),
  { key: 'closing', designs: ARCHIVED_CLOSINGS, sample: closingSample },
  { key: 'footer', designs: { himalaya: HimalayaFooter }, sample: () => ({ props: {} }) },
];

/** `asked` when it is one of `choices`, else the first of them. */
const pick = (asked, choices) => (choices.includes(asked) ? asked : choices[0]);

/**
 * Prototype: the archive (#/archive, src/routes.js), every design set aside on one page, to look
 * back on, bring back, or borrow from for another page. One chapter per section kind (from each
 * kind's designs.js), then the closing calls and the footers. Each exhibit is the design itself,
 * drawn with a real page's content (samples.js), under a plate naming it, and inside its own
 * error boundary, as archived designs are frozen while the live pieces they use move on.
 *
 * What can't be shown as an exhibit is tried over the whole page from the Archive pill, kept in
 * the address like the program study's choices: the colour theme (?theme=), the bottom bar's
 * look (?tabbar=) and its Menu's drawing (?menuicon=), and the section navigator (?sectionnav=,
 * ?navmark=), over the gallery's own chapters. Leaving, the site's own bar and Menu come back.
 */
export function ArchivePage() {
  const [search, setSearch] = useState(() => window.location.search);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const themes = [...THEMES, ...ARCHIVED_THEMES];
  const bars = [BAR_LOOK, ...ARCHIVED_BAR_LOOKS];
  const menuIcons = [LIVE_MENU_ICON, ...ARCHIVED_MENU_ICONS];
  const theme = pick(params.get('theme'), themes);
  const bar = pick(params.get('tabbar'), bars);
  const menuIcon = pick(params.get('menuicon'), menuIcons);
  const nav = pick(params.get('sectionnav'), NAV_STATES);
  const mark = pick(params.get('navmark'), NAV_MARKS);

  usePageTheme(theme);
  // The bar's look and its Menu's drawing on <html>, as App puts the site's own; the site's
  // come back as the page goes. The plain bar (default) is no look at all.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (bar === 'default') delete root.dataset.tabbar;
    else root.dataset.tabbar = bar;
    return () => {
      root.dataset.tabbar = BAR_LOOK;
    };
  }, [bar]);
  useLayoutEffect(() => {
    if (menuIcon === LIVE_MENU_ICON) return;
    const root = document.documentElement;
    root.dataset.menuIcon = menuIcon;
    return () => delete root.dataset.menuIcon;
  }, [menuIcon]);

  // Keep the address in step with the choice, without a new history entry (as StudyProgramPage)
  const choose = useCallback((key, value) => {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    window.history.replaceState(window.history.state, '', url);
    setSearch(url.search);
  }, []);

  const sectionNav =
    nav === 'off'
      ? null
      : toSectionNav(
          { sectionNav: { mark, ...(nav === 'join' && { join: c.join }) }, cta: SAMPLE_CTA },
          CHAPTERS.map(({ key }) => ({ id: chapterId(key), label: c.chapters[key] })),
        );

  const rows = [
    { key: 'theme', choices: themes, current: theme },
    { key: 'tabbar', choices: bars, current: bar },
    { key: 'menuicon', choices: menuIcons, current: menuIcon },
    { key: 'sectionnav', choices: NAV_STATES, current: nav },
    { key: 'navmark', choices: NAV_MARKS, current: mark },
  ].map((row) => ({ ...row, label: c.rows[row.key], onChoose: (v) => choose(row.key, v) }));

  return (
    <main id="main" className="archive">
      <header className="archive__head container">
        <p className="archive__eyebrow t-label">{c.eyebrow}</p>
        <h1 className="t-title">{c.title}</h1>
        <p className="archive__intro t-body">{c.intro}</p>
        <nav className="archive__index t-meta" aria-label={c.index}>
          {CHAPTERS.map(({ key }) => (
            <button key={key} type="button" onClick={() => jumpToSection(chapterId(key))}>
              {c.chapters[key]}
            </button>
          ))}
        </nav>
      </header>
      {sectionNav && <SectionNav {...sectionNav} />}
      {CHAPTERS.map(({ key, designs, sample }) => (
        <section key={key} id={chapterId(key)} className="archive__chapter" aria-labelledby={`${chapterId(key)}-title`}>
          <div className="archive__chapter-head container">
            <h2 id={`${chapterId(key)}-title`} className="t-heading">
              {c.chapters[key]}
            </h2>
            <span className="archive__count t-meta">{Object.keys(designs).length}</span>
          </div>
          {Object.entries(designs).map(([name, Design]) => {
            const { page, props } = sample(`${chapterId(key)}-${name}`);
            return (
              <div key={name} className="archive__exhibit">
                <p className="archive__plate container">
                  <span className="t-label">
                    {key} · {name}
                  </span>
                  {page && <span className="t-meta">{c.sample.replace('{page}', page)}</span>}
                </p>
                <ExhibitBoundary broken={c.broken}>
                  <Design {...props} />
                </ExhibitBoundary>
              </div>
            );
          })}
        </section>
      ))}
      <StudySwitcher label={c.eyebrow} rows={rows} />
    </main>
  );
}
