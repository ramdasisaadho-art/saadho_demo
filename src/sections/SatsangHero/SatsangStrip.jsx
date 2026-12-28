import { formatDay, formatLocalStart, formatShortDay, formatWhen, isIndia } from '#lib/satsang.js';
import { useViewerZone } from '#lib/viewerZone.js';
import { FactStrip } from '#components/FactStrip.jsx';

// Keeps a line's place until there is something to say on it, so the words above don't move
const TO_COME = '\u00a0';

/**
 * The next Satsang as four facts (FactStrip), as the page's `facts` say them of every Satsang, in this order:
 *   date      · countdown (or "The doors are open" / "Live now")
 *   time      · "Every Sunday" (or the viewer's own time, outside India)
 *   language  · the following Sunday's language, so the alternation reads naturally
 *   format    · when the link opens
 * Without a session (the built HTML, which is the same on every day) it says only that.
 * words: { facts, label, yourTime, noLanguage }: the page's, and what stands by a time of the viewer's own, and for
 *        a language that isn't known yet
 * arrive and className pass through to FactStrip.
 */
export function SatsangStrip({ words, session, following, status, now, ...strip }) {
  const zone = useViewerZone();
  const [date, time, language, format] = words.facts;
  const facts = session
    ? [
        { ...date, value: formatDay(session.start), sub: formatWhen(session, status, now) },
        isIndia(zone) ? time : { ...time, sub: `${formatLocalStart(session.start, zone)}, ${words.yourTime}` },
        {
          ...language,
          value: session.language ?? words.noLanguage,
          sub: following.language ? `${following.language} on ${formatShortDay(following.start)}` : language.sub,
        },
        format,
      ]
    : [{ ...date, sub: TO_COME }, { ...time, sub: TO_COME }, { ...language, sub: TO_COME }, format];

  return <FactStrip facts={facts} aria-label={words.label} {...strip} />;
}
