import { MoreLink } from '#components/MoreLink.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { isPlainClick } from '#lib/links.js';
import { say } from '#lib/talks/tell.js';
import { inPlaces } from '#sections/Talks/find/inPlaces.js';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './pebble-subjects.css';

/** Where a subject has a line with its tags beside it. */
const ROWS = '(min-width: 700px)';

/**
 * The pebble grown into every subject, the page's own index (SubjectList), the language and the length at its foot.
 * A subject folds it; a way leaves it open, and the counts change.
 * What it is given: BarPebble.jsx
 */
export function PebbleSubjects({ words, given, chosen, fold }) {
  const { everything, saved, index, among, ways, choose, count } = given;
  const rows = useMediaQuery(ROWS);
  const closing = (one) => ({
    ...one,
    link: {
      ...one.link,
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        chosen(() => one.link.onClick(e));
        fold(e.detail ? 'focus' : 'key');
      },
    },
  });
  const topics = rows ? inPlaces(index, words.places.map(({ subjects }) => subjects)) : index;
  const show = count === 1 ? words.subjects.showOne : say(words.subjects.show, { n: count });
  return (
    <div className="pebble-subjects">
      <div className="pebble-subjects__rows pebble__comes" data-scrolls>
        <SubjectList
          everything={closing(everything)}
          saved={saved && closing(saved)}
          topics={topics.map((topic) => ({ ...closing(topic), among: among?.includes(topic.key), tags: topic.tags.map(closing) }))}
          tagLinks
          rows={rows}
          className="pebble-subjects__list"
        />
      </div>
      <div className={cx('pebble-subjects__foot', 'pebble__comes')}>
        <Ways ways={ways} choose={(change) => chosen(() => choose(change))} plain />
        {ways.some((way) => way.value) && <MoreLink className="pebble-subjects__show" label={show} onClick={(e) => fold(e.detail ? 'press' : 'key')} />}
      </div>
    </div>
  );
}
