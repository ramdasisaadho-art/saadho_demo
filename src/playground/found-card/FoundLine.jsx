import { Ornament } from '#components/icons/Ornament.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import { useCutToFit } from '#studies/talks/found/useCutToFit.js';
import './found-line.css';

/** How much of what is quoted stands before the word. */
const BEFORE = 0.4;

/** What a line begins with, by the kind of what was found. */
export function leadOf({ kind, at }, { found: { card } }) {
  return { question: card.asked, description: card.described, said: say(card.saidAt, { time: timeOf(at ?? 0) }), subject: card.on }[kind];
}

/**
 * The words that were found, as they stand in the talk or in what is written of it: two lines, cut between two words,
 * and what they are in a word before them.
 * tells:    { kind, text, marks, at } (told.js)
 * lead:     whether it says what they are;  marker: whether a flame stands before a question
 * children: what stands at the end of the last line (its room is kept: --end-room)
 */
export function FoundLine({ tells, id, lead = true, className, children }) {
  const { words } = useTalksContext();
  const { kind, text, marks } = tells;
  const cut = useCutToFit(text, 130);
  const isVoice = kind === 'question' || kind === 'said';
  return (
    <div className={cx('found-line', `found-line--${kind}`, className)}>
      <div className="found-line__in">
        <p className={cx('found-line__place', isVoice ? 't-statement-s' : 't-body-s')} id={id}>
          <span className="found-line__text" ref={cut.ref}>
            {kind === 'question' && <Ornament name="flame" className="found-line__flame" />}
            {lead && leadOf(tells, words) && <span className="found-line__lead t-meta">{leadOf(tells, words)} </span>}
            <span lang={langOf(text)}>
              <Marked text={text} marks={marks} most={cut.most} before={Math.round(cut.most * BEFORE)} />
            </span>
            {children && <span className="found-line__room" />}
          </span>
        </p>
        {children}
      </div>
    </div>
  );
}
