import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { prefersReducedMotion } from '../../lib/motion.js';
import { SECTION_KINDS } from '../../components/program/sections.js';
import { normalizeProgram } from './programContent.js';
import { CLOSINGS, HERO_LOOKS, MENU_ICONS, SECTION_NAV_MARKS, SECTION_NAV_STATES, SHRINES, STUDY, TABBAR_LOOKS, THEMES, closingNameOf, heroLookOf, isShrineSection, menuIconOf, shrineOf, tabbarLookOf, themeOf, variantOf } from './study.js';
import { MOUNTAIN_PLACES, mountainsOf, mountainsParam, washOf } from './watercolorStudy.js';
import './study-switcher.css';

/**
 * Prototype: a small pill that opens a sheet with one row per section kind on the page: its
 * name, which scrolls to the section, and its variants as chips, the one on show marked.
 * Above them, a row for the colour theme of the whole site (?theme=, themeOf), one for the
 * phone bottom bar's look (?tabbar=, tabbarLookOf), one for its Menu's drawing in the painted
 * looks (?menuicon=, menuIconOf), one for the hero's look (?hero=), whose
 * name scrolls to the top, and one for the painting the passage's shrine is set over
 * (?shrine=, shrineOf), whose name scrolls to that passage.
 * Shown with ?study=1 (StudyProgramPage). Esc closes it and returns to the pill. After the
 * kinds, a row for the closing call (?closing=), whose name scrolls to the page's end. Its last row
 * turns the section navigator on, off, or on with a Join (?sectionnav=, withSectionNav), and
 * the one after picks the marks beside its name (?navmark=, withNavMark). The last two turn the
 * watercolour on and off: the gentle washes at every change of colour (?wash=), and the bolder
 * mountains, design by design or all at once (?mountains=).
 */
export function StudySwitcher({ content, params, onChoose }) {
  const [open, setOpen] = useState(false);
  const pill = useRef(null);
  const sheetId = useId();

  // The first section of each kind, in page order
  const rows = useMemo(() => {
    const seen = new Map();
    for (const s of normalizeProgram(content, SECTION_KINDS).sections) {
      if (STUDY[s.kind] && !seen.has(s.kind)) seen.set(s.kind, s);
    }
    return [...seen.values()];
  }, [content]);

  // The passage set over the Shivalinga, whose painting the shrine row chooses; none, no row
  const shrineAt = useMemo(
    () => normalizeProgram(content, SECTION_KINDS).sections.find(isShrineSection)?.id,
    [content],
  );

  // The navigator's state on show: as the address asks, or else as the content has it
  const navState = useMemo(() => {
    const asked = Object.entries(SECTION_NAV_STATES).find(([, v]) => v === params.get('sectionnav'));
    if (asked) return asked[0];
    const nav = normalizeProgram(content, SECTION_KINDS).sectionNav;
    return !nav ? 'off' : nav.join ? 'join' : 'on';
  }, [content, params]);
  const navMark = SECTION_NAV_MARKS.includes(params.get('navmark'))
    ? params.get('navmark')
    : (normalizeProgram(content, SECTION_KINDS).sectionNav?.mark ?? 'rules');

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      pill.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const behavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: behavior(), block: 'start' });
  // The closing call has no id of its own: it is the end of the page's main, just before the footer
  const scrollToClosing = () => document.getElementById('main')?.scrollIntoView({ behavior: behavior(), block: 'end' });
  const closing = closingNameOf(params);
  const heroLook = heroLookOf(params);
  const shrine = shrineOf(params);
  const theme = themeOf(params, content.theme);
  const tabbarLook = tabbarLookOf(params);
  const menuIcon = menuIconOf(params);

  // The watercolour: the washes on or off; the mountains, each chip one design's, `all` every one
  const wash = washOf(params) ? 'on' : 'off';
  const mountains = mountainsOf(params);
  const allMountains = MOUNTAIN_PLACES.every((p) => mountains.has(p));
  const hasMountains = (name) => (name === 'all' ? allMountains : mountains.has(name));
  const toggleMountains = (name) => {
    let next;
    if (name === 'all') next = new Set(allMountains ? [] : MOUNTAIN_PLACES);
    else {
      next = new Set(mountains);
      if (next.has(name)) next.delete(name);
      else next.add(name);
    }
    onChoose('mountains', mountainsParam(next));
  };

  return (
    <div className="study-switcher">
      {open && (
        <div className="study-switcher__sheet" id={sheetId} role="group" aria-label="Section designs">
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Theme</span>
            <div className="study-switcher__chips">
              {THEMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === theme && 'is-current')}
                  aria-pressed={name === theme}
                  onClick={() => onChoose('theme', name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Bottom bar</span>
            <div className="study-switcher__chips">
              {TABBAR_LOOKS.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === tabbarLook && 'is-current')}
                  aria-pressed={name === tabbarLook}
                  onClick={() => onChoose('tabbar', name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Menu icon</span>
            <div className="study-switcher__chips">
              {MENU_ICONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === menuIcon && 'is-current')}
                  aria-pressed={name === menuIcon}
                  onClick={() => onChoose('menuicon', name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="study-switcher__row">
            <button
              type="button"
              className="study-switcher__kind t-body-s t-strong"
              onClick={() => window.scrollTo({ top: 0, behavior: behavior() })}
            >
              Hero
            </button>
            <div className="study-switcher__chips">
              {HERO_LOOKS.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === heroLook && 'is-current')}
                  aria-pressed={name === heroLook}
                  onClick={() => onChoose('hero', name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          {shrineAt && (
            <div className="study-switcher__row">
              <button type="button" className="study-switcher__kind t-body-s t-strong" onClick={() => scrollTo(shrineAt)}>
                Shrine
              </button>
              <div className="study-switcher__chips">
                {Object.keys(SHRINES).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={cx('study-switcher__chip', 't-meta', name === shrine && 'is-current')}
                    aria-pressed={name === shrine}
                    onClick={() => onChoose('shrine', name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {rows.map((s) => (
            <div key={s.kind} className="study-switcher__row">
              <button type="button" className="study-switcher__kind t-body-s t-strong" onClick={() => scrollTo(s.id)}>
                {s.kind}
              </button>
              <div className="study-switcher__chips">
                {Object.keys(STUDY[s.kind]).map((name) => {
                  const current = name === variantOf(s.kind, params);
                  return (
                    <button
                      key={name}
                      type="button"
                      className={cx('study-switcher__chip', 't-meta', current && 'is-current')}
                      aria-pressed={current}
                      onClick={() => onChoose(s.kind, name)}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          {content.closing && (
            <div className="study-switcher__row">
              <button type="button" className="study-switcher__kind t-body-s t-strong" onClick={scrollToClosing}>
                Closing
              </button>
              <div className="study-switcher__chips">
                {Object.keys(CLOSINGS).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={cx('study-switcher__chip', 't-meta', name === closing && 'is-current')}
                    aria-pressed={name === closing}
                    onClick={() => onChoose('closing', name)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Section nav</span>
            <div className="study-switcher__chips">
              {Object.entries(SECTION_NAV_STATES).map(([name, value]) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === navState && 'is-current')}
                  aria-pressed={name === navState}
                  onClick={() => onChoose('sectionnav', value)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Nav mark</span>
            <div className="study-switcher__chips">
              {SECTION_NAV_MARKS.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === navMark && 'is-current')}
                  aria-pressed={name === navMark}
                  onClick={() => onChoose('navmark', name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Wash</span>
            <div className="study-switcher__chips">
              {['off', 'on'].map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', name === wash && 'is-current')}
                  aria-pressed={name === wash}
                  onClick={() => onChoose('wash', name === 'on' ? '1' : '0')}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="study-switcher__row">
            <span className="study-switcher__kind t-body-s t-strong">Mountains</span>
            <div className="study-switcher__chips">
              {['all', ...MOUNTAIN_PLACES].map((name) => (
                <button
                  key={name}
                  type="button"
                  className={cx('study-switcher__chip', 't-meta', hasMountains(name) && 'is-current')}
                  aria-pressed={hasMountains(name)}
                  onClick={() => toggleMountains(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        ref={pill}
        className="study-switcher__pill t-label"
        aria-expanded={open}
        aria-controls={open ? sheetId : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        Study
      </button>
    </div>
  );
}
