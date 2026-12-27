import { useState } from 'react';
import { ARCHIVE, LOOKS_GOOD } from '../../tasks/changes.js';
import { useDrafts, writeDraft } from '../../tasks/drafts.js';
import { send, takeBack } from '../../tasks/store.js';
import { isOnSite, versionAbout } from '../cards.js';

/** The state that brings a task to a column (cards.js, columnOf). */
const STATE_OF = { you: 'review', making: 'progress', done: 'done', aside: ARCHIVE };
const WENT = { you: 'It waits for you.', making: 'It’s being made.', done: 'It’s done.', aside: 'It’s set aside.' };

/**
 * What one can do on a card, with one of its tasks, each seen at once and brought to its file (tasks/store.js). A component nobody has talked about yet has no
 * file: the first word on it, or the first picture, makes it.
 * draft: { says, on }, what is being written, or null; draftAt: where it is kept (tasks/drafts.js); write(words)
 * done: { says, back(), at }: what was done last, how it is taken back, and where that is said, 'say' or 'stands'
 */
export function useActs(card, task, version) {
  const draftAt = task ? `task/${task.name}` : card.key;
  const draft = useDrafts()[draftAt] ?? null;
  const [last, setDone] = useState(null);
  // Said beside the task it was done to, or that was made by it
  const done = last && (last.about === task?.name || !last.about) ? last : null;

  /** says: words, and on, the version they are about. isWritten: they are the reader's own, and go back into the field if taken back */
  function put(about, to, { says, on, isWritten, done: words, at = 'say' }) {
    const id = send({ ...(about ? { task: about.name } : { part: card.key, title: card.name }), to, ...(says && { says }), ...(on && { on }) }, { draft: isWritten ? draftAt : undefined });
    setDone({
      about: about?.name,
      says: words,
      at,
      back() {
        setDone(null);
        if (isWritten) writeDraft(draftAt, { says, on });
        const before = about ? { task: about.name, to: about.isArchived ? ARCHIVE : about.state, changed: about.changed } : { task: id, to: ARCHIVE };
        takeBack(id, { ...before, ...(says && { unsays: says }) });
      },
    });
  }

  return {
    draftAt,
    draft,
    done,
    /** The version a comment is about is the one that was on show as it was begun, until another is asked for. */
    write: (says) => writeDraft(draftAt, says ? { says, on: draft?.on ?? version?.id ?? '' } : null),
    turnTo: (id) => writeDraft(draftAt, { ...draft, on: id }),
    say() {
      const { says, on } = draft;
      writeDraft(draftAt, null);
      put(task, 'progress', { says: says.trim(), on, isWritten: true, done: 'Your words are on it.' });
    },
    answer: (about, words) => put(about, 'progress', { says: words, done: 'Your answer is on it.' }),
    /** A version that is found good, and isn't on the site yet, has a way to go still: an agent puts it there (AGENTS.md). Of a task about no
        version it isn't said of the one that is on the site, and only happens to be on show. */
    isGood(about) {
      const isThere = !version || isOnSite(version);
      put(about, isThere ? 'done' : 'progress', { says: LOOKS_GOOD, on: isThere && !versionAbout(about, card) ? '' : version.id, done: isThere ? WENT.done : `Good. An agent puts “${version.name}” on the site next.` });
    },
    move: (column) => put(task, STATE_OF[column], { done: WENT[column], at: 'stands' }),
    give(pictures) {
      for (const picture of pictures) send({ ...(task ? { task: task.name } : { part: card.key, title: card.name }), picture: { file: picture.name } }, { picture });
    },
    takeOff(file) {
      send({ task: task.name, forgets: file });
    },
  };
}
