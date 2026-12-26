import { MoreLink } from '#components/MoreLink.jsx';
import { lengthInWords, say } from '#lib/talks/tell.js';

/** The quiet way to the full talk that this one was cut from; nothing where there is none. fullTalk, words: README.md */
export function FullTalk({ fullTalk, words, className }) {
  if (!fullTalk) return null;
  return <MoreLink className={className} href={fullTalk.href} label={say(words.next.fullTalk, { length: lengthInWords(fullTalk.talk.seconds, words.list) })} />;
}
