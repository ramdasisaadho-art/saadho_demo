import { cx } from '#lib/cx.js';
import { FoundFilms } from '#studies/talks/found/FoundFilms.jsx';
import { FoundStage as Stage } from '../tools/shared/FoundStage.jsx';
import finds from './finds.json';
import { WORDS } from './words.js';
import './found-stage.css';

/**
 * What a search finds, each talk as one of the cards, as many as the page would show.
 * asked:  the words (finds.json);  opened: which card is open, from 0: pressed as a hand would
 * only:   which of the talks found, by their number, if not all that are kept
 * className: of the list, for a design that has a say in it
 * flows:  each column makes room by itself
 * even:   the cards of a row are of one height, and an open one stays within it
 */
export function FoundStage({ Card, asked, opened, only, even = false, flows = false, className }) {
  return (
    <Stage
      finds={finds}
      words={WORDS}
      asked={asked}
      only={only}
      opens="article [aria-expanded]"
      opened={opened}
      className="found-card-stage"
      render={(answer, talk) => (
        <FoundFilms
          key={`${asked} ${only?.join()}`}
          Card={Card}
          className={cx('finds-cards', even && 'finds-cards--even', className)}
          flows={flows}
          answer={answer}
          talk={talk}
          most={answer.list.length}
          within={null}
          showMore={() => {}}
        />
      )}
    />
  );
}
