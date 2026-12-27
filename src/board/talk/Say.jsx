import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { Grows } from '../../tasks/Grows.jsx';
import { PICTURE_TYPES } from '../../tasks/pictureRules.js';
import { forgetRefused, useTasks } from '../../tasks/store.js';
import { Done } from './Done.jsx';
import { Replies } from './Replies.jsx';
import './say.css';

/**
 * The line to say something on, as high as its words. Under it is what can be pressed instead, or, once there are words, what sends them.
 * onPictures(files): given with it;  wrong: why some weren't taken
 */
export function Say({ card, version, acts, onPictures, wrong }) {
  const { isAway, refused } = useTasks();
  const { draft, done, write, turnTo, say } = acts;
  const [task] = card.tasks;
  const field = useRef(null);
  const chooser = useRef(null);
  const words = draft?.says ?? '';
  const isAsked = task?.state === 'review' && !task.isArchived && task.ask && !task.answers?.length;
  const label = isAsked ? 'Your answer' : 'What you think';
  const isRefused = refused && refused.draft === card.key;

  /** The keyboard stays with the field; a hand that pressed something else has no need of it. */
  const act = (what) => (e) => {
    what();
    if (!e?.detail) field.current.focus({ preventScroll: true });
  };
  const send = act(() => words.trim() && say());

  return (
    <div className="say">
      <div onKeyDown={(e) => e.key === 'Escape' && field.current.blur()}>
        <Grows ref={field} className="say__field t-body-s" aria-label={label} placeholder={label} value={words} onChange={(e) => write(e.target.value)} onSend={send} />
      </div>
      <div className="say__row">
        {words ? <Button size="sm" plain onClick={send}>Send</Button> : task && <Replies task={task} acts={acts} onPress={act} />}
        <span role="status">{done?.at === 'say' && !isRefused && !words && <Done done={done} />}</span>
        <button type="button" className="say__quiet t-meta" onClick={() => chooser.current.click()}>Add a picture</button>
        <input
          ref={chooser}
          type="file"
          accept={PICTURE_TYPES.join()}
          multiple
          hidden
          onChange={({ target }) => {
            onPictures([...target.files]);
            // The same one can be chosen again
            target.value = '';
          }}
        />
      </div>
      {words && card.versions.length > 1 && <AboutWhich card={card} on={draft.on} version={version} onTurn={turnTo} />}
      <div className="say__notes t-meta" role="status">
        {wrong && <p className="talk__wrong">{wrong}</p>}
        {isRefused && <p className="talk__wrong">{refused.why} <button type="button" className="playground__link" onClick={forgetRefused}>All right</button></p>}
        {isAway && <p>The site isn’t answering just now. What you write is kept, and goes as soon as it’s back.</p>}
      </div>
    </div>
  );
}

/** Which version the words are about; another on show by now is offered. */
function AboutWhich({ card, on, version, onTurn }) {
  const about = card.versions.find(({ id }) => id === on);
  return (
    <p className="say__about t-meta">
      {about && <>About “{about.name}”</>}
      {version.id !== on && <> <button type="button" className="playground__link" onClick={() => onTurn(version.id)}>Make it about “{version.name}”</button></>}
    </p>
  );
}
