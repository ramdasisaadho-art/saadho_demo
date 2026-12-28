import { useEffect, useRef, useState } from 'react';
import { go, link, useAddress } from '../playground/tools/address.js';
import { BACK } from '../playground/tools/back.js';
import { ToolLinks } from '../playground/tools/ToolLinks.jsx';
import { ARCHIVE, LOOKS_GOOD } from './changes.js';
import { NEW, useDrafts, writeDraft } from './drafts.js';
import { Empty } from './Empty.jsx';
import { Moves } from './Moves.jsx';
import { NewTask } from './NewTask.jsx';
import { Notice } from './Notice.jsx';
import { pictureAt } from './Pictures.jsx';
import { addressOf, groupsOf, tabOf, TABS } from './places.js';
import { send, takeBack, useTasks } from './store.js';
import { Task } from './Task.jsx';
import { TaskList } from './TaskList.jsx';
import { useHeld } from './useHeld.js';
import '../playground/tools/playground.css';
import '../playground/tools/words.css';
import '../playground/tools/list.css';
import './board.css';

/** What is said once something has gone to a tab. */
const WENT = { review: 'It’s to be reviewed again.', progress: 'It’s in progress.', done: 'It’s done.', [ARCHIVE]: 'It’s in the archive.' };

/**
 * /tasks: one task open, and the others of its tab as quiet lines beside it, or under it in a narrow window. What was pressed
 * takes the task to its tab, and the next one comes. The address says which tab and which task.
 */
export default function Board() {
  const store = useTasks();
  const params = new URLSearchParams(useAddress().split('?')[1]);
  const drafts = useDrafts();
  const { tasks, isHeld, hold, showChanged } = useHeld(store.tasks);
  // What was done last, for a while: { id, says, back(): takes it back }
  const [done, setDone] = useState(null);
  const main = useRef(null);

  const isKnown = Boolean(tasks);
  const tab = TABS[params.get('tab')] ? params.get('tab') : 'review';
  const groups = isKnown ? groupsOf(tasks, tab) : [];
  const all = groups.flatMap(([, some]) => some);
  // The one that was on show last stays, whatever comes over it in the list
  const last = useRef(null);
  const named = (name) => all.find((one) => one.name === name);
  const task = named(params.get('task')) ?? named(last.current) ?? all[0];
  const at = all.indexOf(task);

  // The address of a task leads to it wherever it is by now
  useEffect(() => {
    const asked = tasks?.find(({ name }) => name === params.get('task'));
    if (asked && tabOf(asked) !== tab) go(addressOf(tabOf(asked), asked.name), { isStep: false });
  }, [isKnown]); // eslint-disable-line react-hooks/exhaustive-deps

  // Another task is read from its top, and the keyboard goes along where what it was on is gone
  useEffect(() => {
    if (last.current && task && last.current !== task.name) {
      if (main.current.getBoundingClientRect().top < 0) window.scrollTo({ top: 0, behavior: 'instant' });
      if (document.activeElement === document.body) main.current.querySelector('h2')?.focus({ preventScroll: true });
    }
    last.current = task?.name;
  }, [task?.name]);

  // The pictures of the others are fetched before they are asked for, so the next task comes whole
  useEffect(() => {
    all.flatMap(({ pictures = [] }) => pictures).forEach((picture) => {
      if (!picture.isMissing) new Image().src = pictureAt(picture);
    });
  }, [isKnown, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Takes the open task somewhere, with words or without, and the next one takes its place. isWritten: the words are the reader's own */
  function put(to, says, { isWritten = false } = {}) {
    const from = tabOf(task);
    const isLeaving = to !== from;
    const next = all[at + 1] ?? all[at - 1];
    if (isLeaving) go(addressOf(tab, next?.name), { isStep: false });
    hold(task, false);
    const id = send({ task: task.name, to, ...(says && { says }) });
    setDone({
      id,
      says: isLeaving ? WENT[to] : 'Your words are on it.',
      back() {
        if (isWritten) writeDraft(task.name, says);
        takeBack(id, { task: task.name, to: from, changed: task.changed, ...(says && { unsays: says }) });
        go(addressOf(from, task.name), { isStep: false });
      },
    });
  }

  function add(title, says) {
    const id = send({ title, ...(says && { says }) });
    setDone({ id, says: 'Added. It’s in progress.', back: () => takeBack(id, { task: id, to: ARCHIVE }) });
  }

  /** What couldn't be written is given back to where it was written. */
  const { refused } = store;
  useEffect(() => {
    if (!refused) return;
    setDone(null);
    const { task: name, says, title } = refused.change;
    if (title) writeDraft(NEW, { title, says: says ?? '' });
    if (!name || !says || says === LOOKS_GOOD) return;
    // Where the task itself is gone, its words are kept for a new one
    if (store.tasks.some((one) => one.name === name)) writeDraft(name, says);
    else writeDraft(NEW, { title: '', says });
  }, [refused]);

  if (!isKnown) return store.isAway ? <Notice store={store} /> : null;
  return (
    <Moves className="playground tasks" scene={tab} goesTo={(name) => tasks.filter((one) => one.name === name).map(tabOf)[0]}>
      <div className="list tasks__side">
        <header className="tasks__head">
          <a className="list__back t-meta" href={BACK}><span className="chevron chevron--back" aria-hidden="true" /> Back to the site</a>
          <ToolLinks is="tasks" className="list__tools" />
          <h1 className="list__name t-heading">Tasks</h1>
          <NewTask onAdd={add} />
        </header>
        <TaskList groups={groups} tab={tab} open={task} drafts={drafts} />
      </div>
      <main id="main" className="tasks__main" ref={main}>
        <nav className="tasks__tabs" aria-label="Tasks">
          {Object.entries(TABS).map(([key, name]) => {
            const n = tasks.filter((one) => tabOf(one) === key && !one.wrong).length;
            return (
              <a key={key} className="tasks__tab t-body-s" {...link(addressOf(key))} aria-current={key === tab ? 'page' : undefined} data-tab={key}>
                {name}{(n > 0 || key !== ARCHIVE) && <> <span className="tasks__count t-meta">{n}</span></>}
              </a>
            );
          })}
        </nav>
        {task
          ? <Task key={task.name} task={task} tab={tab} at={at} of={all} isHeld={isHeld} onWriting={hold} onShowChanged={showChanged} onPut={put} />
          : <Empty tab={tab} hasFolder={store.hasFolder} />}
      </main>
      <Notice store={store} done={done} onGone={() => setDone(null)} />
    </Moves>
  );
}
