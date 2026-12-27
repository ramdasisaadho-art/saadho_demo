import { Ornament } from '#components/icons/Ornament.jsx';
import { ARCHIVE } from './changes.js';

const SAYS = {
  review: ['Nothing waits for you.', 'What is ready to be looked at comes here.'],
  progress: ['Nothing is being worked on.', 'What you give feedback on comes here, and what you write down yourself.'],
  done: ['Nothing here yet.', 'What looks good to you comes here.'],
  [ARCHIVE]: ['Nothing is put away.', 'What is done can be moved here, so that it’s out of sight. Nothing is ever deleted.'],
};

/** A tab with nothing in it. */
export function Empty({ tab, hasFolder }) {
  const [title, words] = hasFolder ? SAYS[tab] : ['There are no tasks here yet.', 'This copy of the site has no “tasks” folder. It comes with the first task.'];
  return (
    <div className="tasks__empty">
      <Ornament name="flame" />
      <h2 className="t-title-s" tabIndex={-1}>{title}</h2>
      <p className="t-body">{words}</p>
    </div>
  );
}
