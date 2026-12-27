import { Button } from '#components/Button.jsx';
import { say } from '#lib/talks/tell.js';
import './more-foot.css';

/**
 * The foot of the list: the button that adds the next talks, and which of all are on show.
 * What it is given: README.md
 */
export function MoreFoot({ words, talks, first, total, older, children }) {
  if (!older && !children) return null;
  const shown = { n: talks.length, first: first + 1, last: first + talks.length, all: total };
  return (
    <div className="more-foot" data-part="more">
      {older && (
        <Button variant="tint" onClick={() => older()}>
          {words.list.more}
        </Button>
      )}
      {(older || first > 0) && <span className="more-foot__shown t-meta">{say(first ? words.more.shown : words.list.shown, shown)}</span>}
      {children}
    </div>
  );
}
