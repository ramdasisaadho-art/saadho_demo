import { MoreLink } from '#components/MoreLink.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { say } from '#lib/talks/tell.js';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import './finds-head.css';
import '#sections/Talks/found/found-ink.css';

/** How many "Show more talks" adds. */
const MORE = 12;

/** How many talks were found, and the subjects the words lead to. */
export function FindsHead({ answer: { total, subjects }, bare, within }) {
  const { words, subject } = useTalksContext();
  return (
    <div className="finds-head t-body-s">
      <h2 className="t-body-s">{total === 1 ? words.list.one : say(words.found.moment.talks, { n: total })}</h2>
      {!bare && !within &&
        subjects.slice(0, 3).map(({ key }) => {
          const { name, count, link } = subject(key);
          return (
            <a key={key} {...link}>
              {name} <span>{count}</span>
            </a>
          );
        })}
    </div>
  );
}

/** What stands under them: that his words were written down by machine, and the way to the rest. inside: a ref to the list */
export function FindsFoot({ answer: { list, total }, most, showMore, inside }) {
  const { words } = useTalksContext();
  const { older } = useListGrown(inside, list.length);
  return (
    <div className="finds-foot">
      {list.some(({ places }) => places.some(({ kind }) => kind === 'said')) && <p className="found__note t-meta">{words.search.saidNote}</p>}
      {list.length < total && (
        <MoreLink
          className="finds-more"
          label={words.list.more}
          onClick={() => {
            older();
            showMore(most + MORE);
          }}
        />
      )}
    </div>
  );
}
