import { QuestionMark } from '#components/talks/QuestionMark.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import { useCutToFit } from './useCutToFit.js';
import './found-line.css';

/** How much of what is quoted may stand before the word: little enough that it is on the first line of them. */
const BEFORE = 0.3;

/** What stands over the words, by the kind of what was found. */
export function leadOf({ kind, at }, { found: { card } }) {
  return { question: card.asked, description: card.described, said: say(card.saidAt, { time: timeOf(at ?? 0) }), subject: card.on }[kind];
}

/**
 * The words that were found, as they stand in the talk or in what is written of it: two lines, cut between two words,
 * and over them, in a word, what they are. Where that needs no saying they have its line too.
 * tells:    { kind, text, marks, at } (told.js)
 * lead:     what stands over them in the place of that word; null: nothing
 * children: what stands at the end of the last line there is room for, whether words reach it or not (--end-room is kept)
 */
export function FoundLine({ tells, lead: given, id, className, children }) {
  const { words } = useTalksContext();
  const { kind, text, marks } = tells;
  const lead = given === undefined ? leadOf(tells, words) : given;
  const cut = useCutToFit(text, marks, lead ? 140 : 210, BEFORE);
  return (
    <div className={cx('found-line', `found-line--${kind}`, className)}>
      <p className="found-line__place t-body-s" id={id}>
        <span className="found-line__text" ref={cut.ref}>
          {lead && (
            <span className="found-line__lead t-meta">
              {!given && kind === 'question' && <QuestionMark className="found-line__flame" />}
              {lead}{' '}
            </span>
          )}
          <span lang={langOf(text)} data-cut>
            <Marked text={text} marks={marks} most={cut.most} before={cut.before} />
          </span>
          {children && <span className="found-line__room" />}
        </span>
      </p>
      {children}
    </div>
  );
}
