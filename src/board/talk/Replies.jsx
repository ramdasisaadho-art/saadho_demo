import { cx } from '#lib/cx.js';
import './replies.css';

/** What can be pressed where a task waits for the owner: the answers to its question, and that it looks good. onPress(what): the button's own */
export function Replies({ task, acts, onPress = (what) => what }) {
  if (task.state !== 'review' || task.isArchived) return null;
  const { answers = [] } = task;
  const reply = (words, what, isLight) => <button key={words} type="button" className={cx('reply', isLight && 'reply--light', 't-body-s')} onClick={onPress(what)}>{words}</button>;
  return (
    <>
      {answers.map((words) => reply(words, () => acts.answer(task, words)))}
      {reply('Looks good', () => acts.isGood(task), answers.length > 0)}
    </>
  );
}
