import { useId, useRef } from 'react';
import { NEW, useDrafts, writeDraft } from './drafts.js';
import { Grows } from './Grows.jsx';
import './new-task.css';

const EMPTY = { title: '', says: '' };

/** A line to write a new task on. Once there is something on it, there is room for a few words more. onAdd(title, words) */
export function NewTask({ onAdd }) {
  const { [NEW]: { title, says } = EMPTY } = useDrafts();
  const id = useId();
  const field = useRef(null);
  const keep = (changes) => {
    const now = { title, says, ...changes };
    writeDraft(NEW, now.title || now.says ? now : null);
  };
  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      field.current.focus();
      return;
    }
    keep(EMPTY);
    onAdd(title.trim(), says.trim());
  };
  return (
    <form className="new-task" data-open={title || says ? '' : undefined} onSubmit={add}>
      <label className="visually-hidden" htmlFor={id}>A new task</label>
      <input id={id} ref={field} className="list__field new-task__title t-body-s" placeholder="A new task" maxLength={160} autoComplete="off" value={title} onChange={(e) => keep({ title: e.target.value })} />
      {(title || says) && (
        <div className="new-task__more">
          <Grows className="new-task__words t-body-s" aria-label="More about it" placeholder="More about it, if you like" value={says} onChange={(e) => keep({ says: e.target.value })} onSend={add} />
          <span className="new-task__ways">
            <button type="submit" className="new-task__way new-task__way--add t-body-s">Add</button>
            <button type="button" className="new-task__way t-body-s" onClick={() => keep(EMPTY)}>Put away</button>
          </span>
        </div>
      )}
    </form>
  );
}
