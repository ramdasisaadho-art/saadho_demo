import { MoreLink } from '#components/MoreLink.jsx';
import { say } from '#lib/talks/tell.js';
import { Ways } from '../find/Ways.jsx';
import './pebble-ways.css';

/**
 * The pebble grown into the language and the length: the same rows as over the list, and how many talks are left. A
 * choice leaves it open.
 * What it is given: BarPebble.jsx
 */
export function PebbleWays({ words, given, chosen, fold }) {
  const { ways, choose, count } = given;
  const isSet = ways.some((way) => way.value);
  return (
    <div className="pebble-ways">
      <div className="pebble-ways__rows pebble__comes" data-scrolls>
        <Ways ways={ways} choose={(change) => chosen(() => choose(change))} />
      </div>
      <div className="pebble-ways__foot pebble__comes" role="status">
        {isSet ? (
          <MoreLink label={count === 1 ? words.subjects.showOne : say(words.subjects.show, { n: count })} onClick={(e) => fold(e.detail ? 'press' : 'key')} />
        ) : (
          <span className="t-meta">{count === 1 ? words.list.one : say(words.more.talks, { n: count })}</span>
        )}
      </div>
    </div>
  );
}
