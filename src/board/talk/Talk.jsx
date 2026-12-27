import { About } from './About.jsx';
import { Ideas } from './Ideas.jsx';
import { Others } from './Others.jsx';
import { Said } from './Said.jsx';
import { Say } from './Say.jsx';
import { Stands } from './Stands.jsx';
import { useActs } from './useActs.js';
import { useGiven } from './useGiven.js';
import './talk.css';

/**
 * What a card is about in words, what was said about it, and one line to say something on. That line stays where it is, whatever comes of
 * it: what is said last is under it, and what was there before a press away.
 * version: the one of its versions on show, which a comment is about; null of a task alone
 */
export function Talk({ card, version }) {
  const [task, ...others] = card.tasks;
  const acts = useActs(card, version);
  const { isOver, wrong, take } = useGiven(acts.give);
  return (
    <section className="talk" aria-label="What was said" data-over={isOver || undefined}>
      {task && <About task={task} isNamed={task.title !== card.name} />}
      <Say card={card} version={version} acts={acts} onPictures={take} wrong={wrong} />
      {task?.references?.length > 0 && <Ideas pictures={task.references} onTakeOff={acts.takeOff} />}
      {task?.feedback?.length > 0 && <Said entries={task.feedback} card={card} />}
      {task && <Stands card={card} acts={acts} />}
      <Others tasks={others} card={card} acts={acts} />
    </section>
  );
}
