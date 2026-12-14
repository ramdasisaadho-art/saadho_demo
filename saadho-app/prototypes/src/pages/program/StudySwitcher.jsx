import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cx } from '../../lib/cx.js';
import { prefersReducedMotion } from '../../lib/motion.js';
import { SECTION_KINDS } from '../../components/program/sections.js';
import { normalizeProgram } from './programContent.js';
import { CLOSINGS, SECTION_NAV_MARKS, SECTION_NAV_STATES, STUDY, closingNameOf, variantOf } from './study.js';
import './study-switcher.css';

/**
 * Prototype: a small pill that opens a sheet with one row per section kind on the page: its
 * name, which scrolls to the section, and its variants as chips, the one on show marked.
 * Shown with ?study=1 (StudyProgramPage). Esc closes it and returns to the pill. After the
 * kinds, a row for the closing call (?closing=), whose name scrolls to the page's end. Its last row
 * turns the section navigator on, off, or on with a Join (?sectionnav=, withSectionNav), and
 * the one after picks the marks beside its name (?navmark=, withNavMark).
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

  return (
    <div className="study-switcher">
      {open && (
        <div className="study-switcher__sheet" id={sheetId} role="group" aria-label="Section designs">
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
