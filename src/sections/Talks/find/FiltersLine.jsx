import { cx } from '#lib/cx.js';
import { EveryWord } from './EveryWord.jsx';
import { QuietWays, SavedWord, saidOf } from './QuietWays.jsx';
import './filters-line.css';

/**
 * One quiet word at the end of the count's line, the door to all that narrows the list: "Subjects, language,
 * length", or what is set of the last two. Where the head says "Every subject" itself, the language and the
 * length are all it has left to open, as a few rows over the list (QuietWays).
 * Before it, the reader's own list, once there is one; on a phone the way back to everything has its room.
 * everySaid: 'phone' or 'always', where the head says "Every subject" itself
 * What else it is given: README.md, "Its parts".
 */
export function FiltersLine({ words, subject, saved, ways, choose, openAll, everySaid, up }) {
  const isSet = ways.some((way) => way.value);
  return (
    <>
      <SavedWord saved={saved} gives={Boolean(subject)} />
      {everySaid !== 'always' && (
        <span className={cx(everySaid && 'filters-line__wide')} data-part="filters">
          <EveryWord words={words} onClick={openAll} isSet={isSet}>
            {ways.length ? saidOf(ways, words, [words.bar.subjects]) : undefined}
          </EveryWord>
        </span>
      )}
      {everySaid && (
        <span className={cx(everySaid === 'phone' && 'filters-line__phone')} data-part="filters">
          <QuietWays {...{ words, ways, choose }} isUp={up?.ways} />
        </span>
      )}
    </>
  );
}
