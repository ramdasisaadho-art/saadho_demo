import { formatDay, formatLocalStart, formatShortDay, formatWhen, isIndia } from '#lib/satsang.js';
import { useViewerZone } from '#lib/viewerZone.js';
import { FactStrip } from '#components/FactStrip.jsx';

// Keeps a line's place until there is something to say on it, so the words above don't move
const TO_COME = '\u00a0';

/* TODO(component, mid): the words of these four facts, the hours and “Link opens 7:30 AM IST” among them, are in the
   code, so an editor can't change them (AGENTS.md 1). Put them in the content of the Satsang hero and pass them in. Words
   are also in parts/CarouselControls.jsx (Previous, Next), Gallery/GalleryCards.jsx (Photo 1 of 9),
   Mantra/MantraMandala.jsx (The syllables), footer/FooterLinks.jsx (Follow Saadho) and components/Avatar.jsx (Signed in).
   */
/**
 * The next Satsang as four facts (FactStrip):
 *   date      · countdown (or "The doors are open" / "Live now")
 *   time      · "Every Sunday" (or the viewer's own time, outside India)
 *   language  · the following Sunday's language, so the alternation reads naturally
 *   format    · when the link opens
 * Without a session (the built HTML, which is the same on every day) it says only what is true of
 * every Satsang.
 * arrive and className pass through to FactStrip.
 */
export function SatsangStrip({ session, following, status, now, ...strip }) {
  const zone = useViewerZone();
  const facts = [
    {
      label: 'Next Satsang',
      value: session ? formatDay(session.start) : 'Every Sunday',
      sub: session ? formatWhen(session, status, now) : TO_COME,
    },
    {
      label: 'Time',
      value: '8:00 – 9:00 AM IST',
      sub: session ? timeNote(session, zone) : TO_COME,
    },
    {
      label: 'Language',
      value: session ? (session.language ?? 'To be shared') : 'Hindi and English',
      sub: session ? languageNote(following) : TO_COME,
    },
    {
      label: 'Format',
      value: 'Live · Online · Free',
      sub: 'Link opens 7:30 AM IST',
    },
  ];

  return <FactStrip facts={facts} aria-label="Next Satsang" {...strip} />;
}

const timeNote = (session, zone) => (isIndia(zone) ? 'Every Sunday' : `${formatLocalStart(session.start, zone)}, your time`);

const languageNote = (following) =>
  following.language ? `${following.language} on ${formatShortDay(following.start)}` : 'Hindi and English alternate';
