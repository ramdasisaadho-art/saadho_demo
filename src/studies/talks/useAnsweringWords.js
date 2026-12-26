import { useMemo } from 'react';

/** As many as the results ever named. */
const MOST = 6;
/** One letter begins too many names to say anything. */
const ENOUGH = 2;

const lower = (text) => text.toLocaleLowerCase();
/** 2: the name begins with it, 1: a word in it does, 0: neither. */
const begins = (name, asked) => (lower(name).startsWith(asked) ? 2 : lower(name).split(/[^\p{L}\p{M}]+/u).some((word) => word.startsWith(asked)) ? 1 : 0);

/**
 * The subjects that answer what is being written: those whose name begins so, at once, the
 * shortest first ("Karma", "Karma, Dharma & Death"), and then those the
 * search finds ("krodh" is Anger), behind them, so that none that stands there moves for it. Until the search
 * has answered these letters, what it said to the ones before them stands.
 * search:   the head's, with its `answer` (find/README.md)
 * subjects: every subject there is, by key: Map(key → subject)
 * Returns { found: the subjects, isNone: something is found, but no subject }
 */
export function useAnsweringWords({ q, answer }, subjects) {
  const asked = lower(q?.trim() ?? '');
  return useMemo(() => {
    if (!asked) return { found: [], isNone: false };
    const own = asked.length < ENOUGH ? [] : [2, 1].flatMap((how) => [...subjects.values()].filter(({ name }) => begins(name, asked) === how).sort((a, b) => a.name.length - b.name.length));
    const said = lower(answer?.asked ?? '');
    const holds = said && (asked.startsWith(said) || said.startsWith(asked));
    const theirs = holds ? (answer.subjects ?? []).map(({ key }) => subjects.get(key)) : [];
    const found = [...new Set([...own, ...theirs])].filter((subject) => subject?.count).slice(0, MOST);
    return { found, isNone: !found.length && Boolean(answer?.counts?.all) };
  }, [asked, answer, subjects]);
}
