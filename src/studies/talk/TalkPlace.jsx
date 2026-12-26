import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import './talk-place.css';

/**
 * A line of the brush that is drawn. Of a talk that was cut from a longer one it is the full talk, as long as that is,
 * with the talks cut from it as its darker parts: this one in clay with its name under it, and in gold the one that
 * comes next, where that is one of them. A picture of where one is: the way to the full talk is beside it, in words.
 * talk, next: talks;  fullTalk: null or { talk, parts } (components/talks/next/README.md);  drawn: whether it is there
 */
export function TalkPlace({ talk, next, fullTalk, words, drawn }) {
  const parts = fullTalk?.parts ?? [];
  const own = parts.find((part) => part.talk.id === talk.id);
  const share = (seconds) => `${((seconds / fullTalk.talk.seconds) * 100).toFixed(2)}%`;
  return (
    <div className={cx('talk-place', own && 'talk-place--parts', drawn && 'is-drawn')} aria-hidden="true">
      <Ornament name="rule-l" stretch drawn={drawn} />
      {own && parts.map((part, i) => (
        <span
          key={part.talk.id}
          className={cx('talk-place__part', part === own && 'is-own', part.talk.id === next.id && 'is-next')}
          style={{ '--i': i, '--from': share(part.from), '--long': share(part.to - part.from) }}
        />
      ))}
      {own && <span className="talk-place__name t-meta" style={{ '--from': share(own.from) }}>{words.next.thisPart}</span>}
    </div>
  );
}
