import { Asked } from './Asked.jsx';
import { Ideas } from './Ideas.jsx';
import { Others } from './Others.jsx';
import { Said } from './Said.jsx';
import { Say } from './Say.jsx';
import { Shown } from './Shown.jsx';
import { Stands } from './Stands.jsx';
import { useActs } from './useActs.js';
import { useGiven } from './useGiven.js';
import './talk.css';

/**
 * One task of a card, in two parts, for the page to place (card/card-page.css): what is asked, with the line to answer on right under it, which stays in
 * the window while there is more to read (say.css); and what was shown and said until now.
 * task: null where nobody has talked about the component yet;  version: the one on show, which a comment is about; null of a task alone
 * children: what stands between the two
 */
export function Talk({ card, task, version, children }) {
  const acts = useActs(card, task, version);
  const { isOver, wrong, take } = useGiven(acts.give);
  const { pictures = [], references = [], feedback = [] } = task ?? {};
  const others = card.tasks.filter((one) => one !== task);
  return (
    <>
      <section className="talk talk--asked" aria-label="What is asked" data-over={isOver || undefined}>
        {task && <Asked task={task} isNamed={task.title !== card.name} />}
        <Say {...{ card, task, version, acts, wrong }} onPictures={take} />
        {task && <Stands card={card} task={task} acts={acts} />}
      </section>
      {children}
      {pictures.length + references.length + feedback.length + others.length > 0 && (
        <section className="talk talk--said" aria-label="What was shown and said">
          {pictures.length > 0 && <Shown pictures={pictures} />}
          {references.length > 0 && <Ideas pictures={references} onTakeOff={acts.takeOff} />}
          {feedback.length > 0 && <Said entries={feedback} card={card} task={task} />}
          <Others tasks={others} card={card} />
        </section>
      )}
    </>
  );
}
