import { useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useStroke } from '#sections/Talks/find/useStroke.js';
import { useWordsGlide } from './useWordsGlide.js';
import { useWordsThatFit } from '#sections/Talks/find/useWordsThatFit.js';
import './word-line.css';

/**
 * A few plain words in one line, one of them on show, with the brush's line under it. It never wraps and
 * never runs off: it shows the words that fit. The one on show is always among them: if it is none of the
 * words, or has no room where it stands, it takes the last place, and those before it stay where they are.
 * Asked something, the same line answers: the words found come forward with their counts, the others give way,
 * and all go back to their places after (useWordsGlide.js).
 * words: [{ key, name, on, link }]
 * other: what is on show when it is none of them, { key, name, link? }
 * found: [{ key, name, count, link }], the words that answer, told instead of the others; they may take a second
 *        line where one is too narrow. Empty or left out: the line is as ever
 * quiet: the words step back: they aren't what is looked for
 * stroke: a ref to the line one writes on, which the brush's line becomes while isWriting (useStroke.js)
 * away: the words are in the index (carryWords.js); only the first of `words` stays, and says how many there are
 * carried: a ref, true while they are brought there or back
 * list: a ref to the words' list
 * label: what the line is, read aloud
 */
export function WordLine({ words, other, found, quiet, stroke, isWriting, away, carried, list, label, className }) {
  const own = useRef(null);
  const line = list ?? own;
  const on = other ? { ...other, on: true } : words.find((word) => word.on);
  const all = other ? [...words.slice(0, -1), on] : words;
  const answers = Boolean(found?.length);
  const told = answers ? found : all;
  const fit = useWordsThatFit(line, told, answers ? null : on?.key, answers ? 2 : 1);

  // Every word that has stood here stays, unseen, as it was last: it goes softly, and may come again
  const [met, setMet] = useState(() => new Map(told.map((word) => [word.key, { ...word, isAnswer: answers, counted: answers ? word.count : undefined }])));
  const isMet = ({ key, count }) => met.get(key)?.isAnswer === answers && (!answers || met.get(key).counted === count);
  if (!told.every(isMet)) {
    setMet(new Map([...met, ...told.map((word) => [word.key, { ...word, isAnswer: answers, counted: answers ? word.count : met.get(word.key)?.counted }])]));
  }

  const shown = fit ? fit.keys.map((key) => told.find((word) => word.key === key)).filter(Boolean) : told;
  const out = [...told.filter((word) => !shown.includes(word)), ...[...met.values()].filter(({ key }) => !told.some((word) => word.key === key))];
  useWordsGlide(line, fit, carried);
  const bare = useStroke(line, on?.key, fit, stroke, isWriting, carried);

  return (
    <nav className={cx('word-line', quiet && 'is-quiet', answers && 'is-found', bare && 'is-bare', away && 'is-away', className)} aria-label={label}>
      <ul className="word-line__words t-body-s" ref={line} data-measured={fit ? '' : undefined} data-lines={fit?.lines}>
        {[...shown, ...out].map((word) => {
          const Tag = word.link ? 'a' : 'span';
          const { isAnswer, counted } = met.get(word.key) ?? {};
          const stays = word === words[0];
          const count = stays && !isAnswer ? word.count : counted;
          return (
            <li
              key={word.key}
              data-key={word.key}
              className={cx('word-line__item', word.key === on?.key && 'is-on')}
              data-stays={stays || undefined}
              data-out={out.includes(word) || undefined}
              inert={away && !stays}
            >
              <Tag className="word-line__word" {...word.link} aria-current={word.on ? 'true' : undefined}>
                <span className="word-line__name">{word.name}</span>
                {count !== undefined && <span className={cx('word-line__count', (isAnswer || (stays && away)) && 'is-told')}>{count}</span>}
              </Tag>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
