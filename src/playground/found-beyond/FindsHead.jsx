import { MoreLink } from '#components/MoreLink.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { say } from '#lib/talks/tell.js';
import { useListGrown } from '#sections/Talks/more/useListGrown.js';
import './finds-head.css';

/** How many "Show more talks" adds. */
const MORE = 12;

/** How many talks were found, and the subjects the words lead to. */
export function FindsHead({ answer: { total, subjects }, bare, within }) {
  const { words, subject } = useTalksContext();
  return (
    <div className="finds-head t-body-s">
      <p>{total === 1 ? words.list.one : say(words.found.moment.talks, { n: total })}</p>
      {!bare && !within &&
        subjects.slice(0, 3).map(({ key, count }) => {
          const { name, link } = subject(key);
          return (
            <a key={key} {...link}>
              {name} <span>{count}</span>
            </a>
          );
        })}
    </div>
  );
}

/** The way to the rest of them. within: a ref to the list */
export function FindsMore({ answer: { list, total }, most, showMore, within }) {
  const { words } = useTalksContext();
  const { older } = useListGrown(within, list.length);
  if (list.length >= total) return null;
  return (
    <MoreLink
      className="finds-more"
      label={words.list.more}
      onClick={() => {
        older();
        showMore(most + MORE);
      }}
    />
  );
}
