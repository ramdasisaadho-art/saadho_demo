import { useLayoutEffect, useMemo, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { Chip } from '#components/Chip.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { PHONE } from '#lib/breakpoints.js';
import { langOf, say } from '#lib/talks/tell.js';
import { SubjectWords } from '#sections/Talks/find/SubjectWords.jsx';
import { Place } from '#sections/Talks/found/FoundTalk.jsx';
import { useFound } from '#sections/Talks/found/useFound.js';
import './search-paper-found.css';

/** How many of the subjects found stand in the one line over the talks. */
const SUBJECTS = 3;
/** About how many letters are quoted of a text the words were found in: one line. */
const QUOTED = { narrow: 24, wide: 48 };

/**
 * The first of what is found, on the search's paper: the subjects in a line, then a few talks, each with its
 * picture, its title and, in the words of the page's own list (Place), where it was found. What comes first
 * comes softly, one after another; with the next letters it changes in its place.
 * asked: the words;  most: how many talks
 * onAnswer(answer): the answer to them stands here (useFound);  onMeant(words): search for these instead
 * within: the name of what the search stays in, if it has one;  search, choose, first: the head's own
 */
export default function SearchPaperFound({ words, asked, search, choose, first, within, most, onAnswer, onMeant }) {
  const { subject } = useTalksContext();
  const { talks, narrowed } = search.scope;
  const answer = useFound(asked, { ...search.scope, kind: null, most });
  const byId = useMemo(() => new Map(talks?.map((talk) => [talk.id, talk])), [talks]);
  const begun = useRef(null);

  // That one letter finds nothing is no answer
  useLayoutEffect(() => {
    if (answer?.asked !== asked || !(answer.failed || answer.counts.all || asked.length > 1)) return;
    begun.current ??= asked;
    onAnswer(answer);
  }, [answer, asked, onAnswer]);

  if (!answer) return null;
  if (answer.failed) return <p className="paper-found__note t-body-s" role="status">{words.search.failed}</p>;
  const { counts, beyond, near } = answer;

  if (!counts.all) {
    return (
      <div className="paper-found__nothing">
        <h2 className="t-heading" role="status">
          {beyond > 0 && within ? say(words.search.nothingIn, { words: answer.asked, subject: within }) : say(words.search.nothing, { words: answer.asked })}
        </h2>
        {beyond > 0 ? (
          <>
            <p className="t-body-s">{beyond === 1 ? words.search.elsewhereOne : say(words.search.elsewhere, { n: beyond })}</p>
            {/* What was typed stays, and so does the paper */}
            <Button variant="tint" onClick={() => choose({ topic: null, tag: null, language: null, length: null, q: search.q })}>
              {words.search.everyTalk}
            </Button>
          </>
        ) : (
          <>
            <p className="t-body-s">{near ? words.search.meant : words.search.tryOne}</p>
            {near ? <Chip lang={langOf(near)} onClick={() => onMeant(near)}>{near}</Chip> : <SubjectWords subjects={first.slice(0, 5)} />}
          </>
        )}
      </div>
    );
  }

  const subjects = within ? [] : answer.subjects.slice(0, SUBJECTS).map(({ key }) => subject(key));
  const quoted = window.matchMedia(PHONE).matches ? QUOTED.narrow : QUOTED.wide;
  return (
    <div className="paper-found" data-comes={!begun.current || begun.current === answer.asked || undefined}>
      <p className="visually-hidden" role="status">{`${words.search.talks}: ${counts.all}`}</p>
      {subjects.length > 0 && (
        <div className="paper-found__subjects">
          <h2 className="t-body-s">{subjects.length > 1 ? words.search.subjects : words.found.kinds.subject}</h2>
          <SubjectWords subjects={subjects} counts role="t-statement-m" />
        </div>
      )}
      <ul>
        {answer.list.map(({ id, places, text }) => {
          const talk = byId.get(id);
          const inTitle = places.find(({ where }) => where === 'title');
          return (
            <li className="paper-found__talk" key={id}>
              <TalkStill talk={talk} soon />
              <div className="paper-found__words">
                <h3 className="t-statement-s">
                  <a className="paper-found__link" href={`/talks/${id}`} lang={langOf(talk.title)}>
                    {inTitle ? <Marked text={talk.title} marks={inTitle.marks} /> : talk.title}
                  </a>
                </h3>
                <div className="paper-found__place">
                  <Place place={places[0]} talk={talk} text={text} asked={answer.asked} most={quoted} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
