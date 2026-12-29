import { PersonControl } from '#forms/fields/PersonControl.jsx';
import { cx } from '#lib/cx.js';
import './sankalp-letter.css';

/** 'My name is {name} and I live in {city}, {country}.' → [[['My name is', 'name', '']], [['and I live in', 'city', ','], ['', 'country', '.']]]: a new phrase wherever words begin. */
function phrasesOf(line) {
  const parts = line.split(/\{(\w+)\}/);
  const phrases = [];
  for (let i = 1; i < parts.length; i += 2) {
    const [, words] = parts[i - 1].match(/^[.,\s]*(.*?)\s*$/);
    const [stop] = parts[i + 1].match(/^[.,]*/);
    if (words) phrases.push([]);
    phrases.at(-1).push({ words, key: parts[i], stop });
  }
  return phrases;
}

/** The letter's voice: the site's for what one writes in sentences; a step smaller on a phone, or a number has no room beside its words. */
export const letterRole = (isNarrow) => (isNarrow ? 't-statement-s' : 't-highlight');

/**
 * Who gives, told as in a letter: "My name is ____ and I live in ____, India." The fields are the site's own (PersonControl), each standing in its
 * sentence, its name small under the line; what is missing takes that place. A phrase stays together: two to a line on a laptop, one on a phone.
 */
export function SankalpLetter({ id, form, gift, isNarrow }) {
  return (
    <div className={cx('sankalp-letter', letterRole(isNarrow))} data-stay>
      {form.sentence.person.map((line) => (
        <div key={line} className="sankalp-letter__line">
          {phrasesOf(line).map((phrase) => (
            <div key={phrase[0].key} className="sankalp-letter__phrase" data-rise>
              {phrase.map(({ words, key, stop }) => (
                <LetterField key={key} words={words} stop={stop}>
                  <PersonControl id={id} field={key} content={form.person} {...gift.details} first={gift.amount !== null} />
                </LetterField>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Words of the letter, the field they lead to, and the stop after it. */
export const LetterField = ({ words, stop, children }) => (
  <>
    {words && <span className="sankalp-letter__words">{words}</span>}
    <div className="sankalp-letter__field">{children}</div>
    {stop && <span className="sankalp-letter__stop" aria-hidden="true">{stop}</span>}
  </>
);
