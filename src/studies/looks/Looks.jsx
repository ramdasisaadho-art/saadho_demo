import { useEffect, useId, useRef, useState } from 'react';
import { useAWhile } from '../../tasks/useAWhile.js';
import { BackToAll } from '../BackToAll.jsx';
import { Choice } from '../Choice.jsx';
import { choose, spellOut } from '../study.js';
import { NameField } from './NameField.jsx';
import { setAsked } from './readySets.js';
import { changeLooks } from './savedLooks.js';
import './looks.css';

/**
 * The panel's line "Ready looks", opened (setRow.js): the owner's own first, which can be called something else or taken away, then those
 * that are ready; and, while the page shows a mix of one's own, the way to keep that. row, onBack: as every line has them (StudyPanel.jsx)
 */
export function Looks({ row: { name, about, group }, onBack }) {
  const id = useId();
  const root = useRef(null);
  // What has a field open: a look's name, or SAVES
  const [writes, setWrites] = useState(null);
  // What was just taken away: { look, to }, and what couldn't be done with it
  const [gone, setGone] = useState(null);
  // Where the keyboard is to go once it is there
  const [goes, goTo] = useState(null);
  const [asItIs, ...ready] = group.options.filter(({ look }) => !look.isYours);
  const yours = group.options.filter(({ look }) => look.isYours);
  const reads = useAWhile(gone, () => {
    // Not from under the keyboard
    if (root.current.querySelector('.looks__gone')?.contains(document.activeElement)) goTo(':checked, [data-begins]');
    setGone(null);
  });

  useEffect(() => {
    const to = goes && root.current.querySelector(goes);
    if (!to) return;
    to.focus({ preventScroll: true });
    to.closest('.looks__one, .study-panel__choice')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    goTo(null);
  });
  useEffect(() => {
    root.current.querySelector(':checked')?.parentElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [group.current]);

  const save = async (title) => {
    const answer = await changeLooks({ title, asks: group.asks });
    if (answer.wrong) return answer;
    setWrites(null);
    choose(group, answer.name);
    goTo(':checked');
    return answer;
  };
  const rename = async (look, title) => {
    const isAsked = setAsked(window.location)?.name === look.name;
    const answer = await changeLooks({ name: look.name, title });
    if (answer.wrong) return answer;
    setWrites(null);
    if (isAsked) choose({ key: 'set' }, answer.name);
    goTo(`[data-renames="${answer.name}"]`);
    return answer;
  };
  const remove = async (look, to) => {
    // The page stays as it is
    if (setAsked(window.location)?.name === look.name) spellOut(look);
    const answer = await changeLooks({ name: look.name, removes: true });
    setGone({ look, to, wrong: answer.wrong });
    if (!answer.wrong) goTo('.looks__undo');
  };
  const putBack = async () => {
    const { isYours, ...look } = gone.look;
    const answer = await changeLooks({ puts: look, to: gone.to });
    if (answer.wrong) setGone({ ...gone, wrong: answer.wrong });
    else {
      setGone(null);
      goTo(`[data-renames="${answer.name}"]`);
    }
  };

  const choice = (option) => <Choice key={option.name} option={option} among={id} isOn={option.name === group.current} words={option.about} onChoose={() => choose(group, option.name)} />;
  const removed = gone && (
    <p key="gone" className="looks__gone t-meta" role="status" {...reads}>
      <span className="study-panel__name">{gone.wrong ?? `“${gone.look.title}” is removed.`}</span>
      {!gone.wrong && <button type="button" className="tool__press looks__undo" onClick={putBack}>Undo</button>}
    </p>
  );
  const own = yours.map((option) =>
    writes === option.name ? (
      <NameField key={option.name} label="Its new name" press="Rename" name={option.label} onGive={(title) => rename(option.look, title)} onGiveUp={() => { setWrites(null); goTo(`[data-renames="${option.name}"]`); }} />
    ) : (
      <div key={option.name} className="looks__one" data-on={option.name === group.current || undefined}>
        {choice(option)}
        <span className="looks__ways">
          <button type="button" className="tool__press looks__way t-meta" data-renames={option.name} aria-label={`Rename “${option.label}”`} onClick={() => setWrites(option.name)}>Rename</button>
          <button type="button" className="tool__press looks__way t-meta" aria-label={`Remove “${option.label}”`} onClick={() => remove(option.look, yours.indexOf(option))}>Remove</button>
        </span>
      </div>
    ));
  const hasOwn = own.length > 0 || gone;
  return (
    <div className="looks" ref={root}>
      <div className="study-panel__head">
        <BackToAll id={id} name={name} onBack={onBack} />
        <p className="study-panel__about t-meta tool__quiet">{about}</p>
        {group.asks && (writes === SAVES
          ? <NameField label="A name for this look" press="Save" onGive={save} onGiveUp={() => { setWrites(null); goTo('[data-begins]'); }} />
          : <button type="button" className="tool__press looks__save t-meta" data-begins onClick={() => setWrites(SAVES)}>Save this look</button>)}
      </div>
      <div className="study-panel__scrolls" role="radiogroup" aria-labelledby={id}>
        {choice(asItIs)}
        {hasOwn && <h2 className="study-panel__title t-meta tool__quiet">Yours</h2>}
        {gone ? own.toSpliced(gone.wrong ? gone.to + 1 : gone.to, 0, removed) : own}
        {hasOwn && ready.length > 0 && <h2 className="study-panel__title t-meta tool__quiet">Ready</h2>}
        {ready.map(choice)}
      </div>
    </div>
  );
}

/** The field for the mix that is on the page. No look's name: those are plain letters. */
const SAVES = '+';
