import { Suspense, lazy, useLayoutEffect, useMemo, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { Chip } from '#components/Chip.jsx';
import { useListContext } from '#components/ListContext.js';
import { KINDS } from '#lib/talks/places.js';
import { langOf, say } from '#lib/talks/tell.js';
import { SubjectWords } from '../find/SubjectWords.jsx';
import { FindsLeaf } from '#sections/Talks/found/FindsLeaf.jsx';
import { FoundGroup } from './FoundGroup.jsx';
import { useFound } from './useFound.js';
import './found.css';

// With what draws the finds comes what finds them (useListPage.js, `wake`)
export { makeReady } from '#sections/Talks/found/ready.js';

// Only where the feature "ask" is on
const FormButton = lazy(() => import('#forms/FormButton.jsx').then((m) => ({ default: m.FormButton })));

/**
 * What the search finds, as the words are typed: the subjects they lead to, and the talks, each once,
 * with the places it was found in: its title, its subject, its description, a question, or what is
 * said in the film. How the talks stand is a design of its own (`Finds`, README.md). Nothing
 * typed yet: words to begin with. Nothing found: the word that was perhaps meant, words to begin
 * with, and a question to Gurudev.
 * q:       the words;  kind: only what is found there (lib/talks/places.js), or null
 * talks:   every talk, null until they have come
 * chosen:  { topic, tag, among, language, length }: what the search stays in;  within: its name, or null
 * topics:  the taxonomy's;  first: the subjects to offer (find/README.md)
 * ask:     the form for a question, null without the feature
 * choose({ place }), type(words), everywhere(): show one kind; search for these instead; search every talk
 * Finds:   the design
 * onAnswer(answer): the words asked for have their answer (useFound), and it stands here (may be left out)
 * bare:    the head says the subjects itself, and offers some where nothing is found
 */
export default function Found({ q, ...rest }) {
  const { words } = useListContext();
  const asked = q.trim();
  if (!asked) {
    return (
      <FoundGroup name={words.search.begin}>
        <Subjects subjects={rest.first} />
      </FoundGroup>
    );
  }
  return <Results asked={asked} {...rest} />;
}

function Results({ asked, kind, talks, chosen, within, topics, first, Finds = FindsLeaf, ask, choose, type, everywhere, onAnswer, bare }) {
  const { words, features, subject, wide } = useListContext();
  // Other words, or another kind, begin again with the first few
  const of = `${kind}|${asked}|${Finds.name}`;
  const [opened, setOpened] = useState({ of });
  const most = useMemo(() => (opened.of === of && opened.most) || Finds.few(wide), [opened, of, Finds, wide]);
  const answer = useFound(asked, { talks, topics, chosen, narrowed: Boolean(within), kind: Finds.byKind ? null : kind, most, inFilms: features.said });
  const byId = useMemo(() => new Map(talks?.map((talk) => [talk.id, talk])), [talks]);

  // Each time: the same words may be asked again. That one letter finds nothing is no answer
  useLayoutEffect(() => {
    if (answer?.asked === asked && (answer.failed || answer.counts.all || asked.length > 1)) onAnswer?.(answer);
  });

  if (!answer) return null;
  if (answer.failed) return <p className="found__note" role="status">{words.search.failed}</p>;

  const { counts, beyond } = answer;
  const kinds = KINDS.filter((one) => counts[one]);
  const everyTalk = (
    <Button variant="tint" onClick={everywhere}>
      {words.search.everywhere}
    </Button>
  );
  if (!counts.all) {
    return (
      <div className="found__nothing arrive">
        <h2 className="t-heading" role="status">
          {beyond > 0 ? say(words.search.nothingIn, { words: answer.asked, subject: within }) : say(words.search.nothing, { words: answer.asked })}
        </h2>
        {beyond > 0 ? (
          <>
            <p>{beyond === 1 ? words.search.elsewhereOne : say(words.search.elsewhere, { n: beyond })}</p>
            {everyTalk}
          </>
        ) : (
          <>
            <p>{words.search.tryOne}</p>
            {answer.near && (
              <>
                <h3 className="t-label">{words.search.meant}</h3>
                <div className="found__chips">
                  <Chip lang={langOf(answer.near)} onClick={() => type(answer.near)}>
                    {answer.near}
                  </Chip>
                </div>
              </>
            )}
            {!bare && (
              <>
                <h3 className="t-label">{words.search.orBegin}</h3>
                <Subjects subjects={first} />
              </>
            )}
            {ask && (
              <div className="found__ask">
                <Suspense>
                  <FormButton form={ask} label={words.talk.ask} />
                </Suspense>
              </div>
            )}
          </>
        )}
      </div>
    );
  }
  return (
    <>
      <p className="visually-hidden" role="status">
        {`${words.search.items}: ${counts.all}. ${kinds.map((one) => `${words.found.kinds[one]}: ${counts[one]}`).join('. ')}`}
      </p>
      {!bare && !Finds.saysSubjects && !within && answer.subjects.length > 0 && (
        <div className="found__subjects arrive">
          <h2 className="t-body-s">{answer.subjects.length > 1 ? words.search.subjects : words.found.kinds.subject}</h2>
          <Subjects subjects={answer.subjects.slice(0, 6).map(({ key }) => subject(key))} counts />
        </div>
      )}
      <Finds
        answer={answer}
        talk={(id) => byId.get(id)}
        most={most}
        bare={bare}
        within={within}
        showMore={(next) => setOpened({ of, most: next })}
        choose={choose}
      />
      {beyond > 0 && (
        <div className="found__beyond">
          {everyTalk}
          <span className="t-meta">{say(words.search.beyond, { n: beyond, subject: within })}</span>
        </div>
      )}
    </>
  );
}

const Subjects = (props) => <SubjectWords role="t-statement-s" {...props} />;
