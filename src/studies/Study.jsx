import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { pageGroups } from './choiceGroups.js';
import { setNamed } from './icons/sets.js';
import { showIcons } from './icons/showIcons.js';
import { cx } from '#lib/cx.js';
import { keepChoices } from './keepChoices.js';
import { offersStudies, openPanel, toSide, usePanelOpen, useSide } from './panelState.js';
import { panelRows } from './parts.js';
import { findPlace, markPlace, otherAddress } from './place.js';
import { setRow, tellMistakes } from './setRow.js';
import { showPart } from './showPart.js';
import { takeBack, useChoices, useSections } from './study.js';
import { StudyPanel } from './StudyPanel.jsx';
import { NO_THEME } from './themes.js';
import { toolWays, WAITS_AT } from './toolWays.js';
import { useKeysOrPointer } from './useKeysOrPointer.js';
import { showTray } from './trays/trays.js';
import { showWaits } from '../tasks/waits.js';
import './tool.css';
import './tool-bar.css';
import './theme-studies.css';

/** So long after the last section has come, the page has all it will have (ms). */
const ALL_THERE = 1000;

/**
 * A study page's own controls, low in a corner: the Studies button, which opens the panel of all that can
 * be changed on the page, the way to this page in the playground, and to the board and the tasks. On the page itself there is nothing. Puts the theme
 * the address asks for on <html>, as a page's layout does, its icons on every icon's place, and its card in the bar.
 * page:  { theme, marks }: the page's own look
 * pages: the addresses that have a study, besides the talks' and the articles' own: a chosen icon set goes along to them (keepChoices.js)
 */
export default function Study({ page, pages }) {
  const choices = useChoices();
  const sections = useSections();
  const isOpen = usePanelOpen();
  const side = useSide();
  const id = useId();
  const bar = useRef(null);
  const button = useRef(null);
  // Which line of the panel is opened: kept while the panel is closed to see the page
  const [at, setAt] = useState(null);
  const looks = pageGroups(choices, page);
  const theme = looks.theme.current;
  const tray = looks.tray.current;
  const icons = looks.icons.current;

  useLayoutEffect(() => {
    // A page may wear no theme: the site's own colours
    if (theme === NO_THEME) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  useLayoutEffect(() => showTray(tray), [tray]);
  useLayoutEffect(() => showIcons(setNamed(icons)), [icons]);
  useEffect(() => keepChoices(pages), [pages]);
  useKeysOrPointer(bar);

  useEffect(() => {
    findPlace();
    showPart();
    // For when it is loaded again
    const leaving = () => markPlace(window.location.href);
    window.addEventListener('pagehide', leaving);
    return () => window.removeEventListener('pagehide', leaving);
  }, []);

  useEffect(() => {
    const told = setTimeout(() => tellMistakes(choices, sections, looks), ALL_THERE);
    return () => clearTimeout(told);
  }, [sections]); // eslint-disable-line react-hooks/exhaustive-deps

  const groups = useMemo(() => {
    const panel = panelRows(choices, sections, looks);
    const ready = setRow(panel, sections, page);
    return ready ? [{ rows: [ready] }, ...panel] : panel;
  }, [choices, sections]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!offersStudies()) return null;
  const all = groups.flatMap((g) => g.rows.map((row) => row.group));
  const isChanged = all.some((g) => g.current !== g.own);
  const finished = otherAddress(all.flatMap((g) => g.keys));
  const close = () => {
    openPanel(false);
    button.current.focus();
  };
  return (
    <div className="study-bar tool" ref={bar} data-side={side}>
      {isOpen && (
        <StudyPanel id={id} groups={groups} at={at} onAt={setAt} onClose={close}>
          <a className="tool__press t-meta" href={finished} onClick={() => markPlace(finished)}>
            Finished page
          </a>
          {isChanged && <button type="button" className="tool__press t-meta" onClick={(e) => { e.currentTarget.previousElementSibling.focus(); takeBack(all); }}>Reset all</button>}
          <button type="button" className="tool__press study-bar__side tool__quiet" aria-label="Move this to the other side" onClick={() => toSide(side === 'left' ? 'right' : 'left')}>
            <span className="tool__chevron" aria-hidden="true" />
          </button>
        </StudyPanel>
      )}
      <div className="study-bar__pill tool__glass">
        <button type="button" ref={button} className="tool__press study-bar__studies t-meta" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} data-changed={isChanged || undefined} onClick={() => openPanel(!isOpen)}>
          Studies
        </button>
        {toolWays(window.location.pathname).map(({ key, name, href }) => (
          <a key={key} className={cx('tool__press t-meta', key === WAITS_AT && 'study-bar__waits')} href={href} ref={key === WAITS_AT ? showWaits : undefined}>{name}</a>
        ))}
      </div>
    </div>
  );
}
