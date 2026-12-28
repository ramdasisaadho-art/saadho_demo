import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import { SubjectWords } from '#sections/parts/list/find/SubjectWords.jsx';
import { quickWords } from '#sections/parts/list/find/quickWords.js';
import './tags-words.css';

/** How many of them stand there: one line on a laptop, two on a phone. */
const SAID = 6;

/**
 * The way to subjects from the head: a few plain words in the mist, what people come with. Each leads
 * straight to its talks. On a phone "Every subject" stands with them, unless the search says it (everySaid).
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsWords({ first, words, openAll, everySaid }) {
  const subjects = quickWords({ first: first.slice(0, SAID), words });
  return (
    <SubjectWords
      // So the focus finds its way back to the word
      subjects={subjects.map((subject) => ({ ...subject, link: { ...subject.link, 'data-opens': subject.key } }))}
      role="t-statement-m"
      className="tags-words"
    >
      {!everySaid && (
        <li className="tags-words__last">
          <EveryWord words={words} onClick={openAll} />
        </li>
      )}
    </SubjectWords>
  );
}
TagsWords.saysEvery = true;
TagsWords.says = SAID;
