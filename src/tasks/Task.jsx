import { useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { go } from '../playground/tools/address.js';
import { StepButton } from '#components/StepButton.jsx';
import { Foot } from './Foot.jsx';
import { Pictures } from './Pictures.jsx';
import { addressOf } from './places.js';
import { Viewer } from './Viewer.jsx';
import { sayWhen } from './when.js';
import { AsWritten, Away, Words } from './Words.jsx';
import './task.css';

/**
 * One task, open: what it is, its pictures and links, what is asked, what was said; and at its foot what one can do with it.
 * at, of:              which it is of the tasks of its tab
 * onPut(to, words):    takes it there, with words or without
 * isHeld, onWriting, onShowChanged: useHeld.js
 */
export function Task({ task, tab, at, of, isHeld, onWriting, onShowChanged, onPut }) {
  const { name, title, area, changed, wrong } = task;
  const step = (by) => go(addressOf(tab, of[at + by].name));
  return (
    <article className="task" data-moves={`task ${name}`} aria-label={title}>
      <div className="task__all">
        <header>
          <div className="task__top">
            <p className="playground__quiet t-meta">{[area, changed && sayWhen(changed)].filter(Boolean).join(' · ')}</p>
            {of.length > 1 && (
              <div className="task__steps">
                <StepButton dir={-1} label="The one before" disabled={at === 0} onClick={() => step(-1)} />
                <span className="playground__quiet t-meta">{at + 1} of {of.length}</span>
                <StepButton dir={1} label="The next one" disabled={at === of.length - 1} onClick={() => step(1)} />
              </div>
            )}
          </div>
          <h2 className="task__title t-title-s" tabIndex={-1}>{title}</h2>
        </header>
        {wrong ? <Wrong name={name} why={wrong} isArchived={task.isArchived} /> : <Inside task={task} tab={tab} onPut={onPut} />}
      </div>
      {!wrong && <Foot task={task} tab={tab} isHeld={isHeld} onWriting={onWriting} onShowChanged={onShowChanged} onPut={onPut} />}
    </article>
  );
}

function Inside({ task, tab, onPut }) {
  const { words, pictures, links, ask, answers, feedback } = task;
  // The picture that is seen large, and what was pressed for it
  const [large, setLarge] = useState(null);
  return (
    <>
      <Words tree={words} className="t-body" />
      {feedback.length > 0 && (
        <ol className="said">
          {feedback.map(({ who, when, words: said, tree }, i) => (
            <li key={i} className="said__one t-body-s">
              <p className="said__who t-meta"><span className="t-strong">{who}</span> <span className="playground__quiet">{sayWhen(when)}</span></p>
              {tree ? <Words tree={tree} /> : <AsWritten words={said} />}
            </li>
          ))}
        </ol>
      )}
      {ask && (
        <section className="task__ask">
          <h3 className="t-highlight">{ask}</h3>
          {tab === 'review' && answers.length > 0 && (
            <div className="task__answers">
              {answers.map((answer) => <button key={answer} type="button" className="task__pill task__answer t-body-s" onClick={() => onPut('progress', answer)}>{answer}</button>)}
            </div>
          )}
        </section>
      )}
      {pictures.length > 0 && <Pictures pictures={pictures} onOpen={(i, from) => setLarge({ i, from })} />}
      {large && <Viewer pictures={pictures.filter((one) => !one.isMissing)} first={large.i} from={large.from} onClose={() => setLarge(null)} />}
      {links.length > 0 && (
        <ul className="task__links">
          {links.map(({ name, to }) => <li key={name + to}><Away to={to} className="task__pill task__link t-body-s">{name}<ArrowIcon className="icon-arrow--sm" /></Away></li>)}
        </ul>
      )}
    </>
  );
}

const Wrong = ({ name, why, isArchived }) => (
  <div className="task__wrong t-body">
    <p>This task has a mistake in its file, so it can’t be shown. {why}</p>
    <p className="playground__quiet t-meta">tasks/{isArchived && 'archive/'}{name}.md. An agent can put it right, and then it’s here by itself.</p>
  </div>
);
