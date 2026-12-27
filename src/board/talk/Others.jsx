import { useState } from 'react';
import { About } from './About.jsx';
import { Replies } from './Replies.jsx';
import { Said } from './Said.jsx';

/** One that was begun here and taken back again has nothing to say. */
const saysSomething = ({ wrong, words = [], pictures = [], links = [], feedback = [], state, isArchived }) =>
  wrong || !isArchived || state === 'review' || words.length + pictures.length + links.length + feedback.length > 0;

/** The card's other tasks, as lines that open: the first is the one that is talked about. */
export const Others = ({ tasks, card, acts }) => {
  const all = tasks.filter(saysSomething);
  return all.length > 0 && (
    <div className="talk__others">
      {all.map((task) => <Other key={task.name} task={task} card={card} acts={acts} />)}
    </div>
  );
};

function Other({ task, card, acts }) {
  const [isOpen, setOpen] = useState(false);
  return (
    <section>
      <button type="button" className="talk__more t-body-s" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}><span className="chevron" aria-hidden="true" />{task.title}</button>
      {isOpen && (
        <div className="talk__other">
          <About task={task} />
          <div className="say__row"><Replies task={task} acts={acts} /></div>
          {task.feedback?.length > 0 && <Said entries={task.feedback} card={card} />}
        </div>
      )}
    </section>
  );
}
