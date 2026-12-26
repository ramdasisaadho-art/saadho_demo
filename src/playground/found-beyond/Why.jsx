import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import { useCutToFit } from './useCutToFit.js';
import './why.css';

/** What was found at a place, as { text, marks }. */
function foundAt({ kind, where, which, marks, also, text }, talk, texts, subject) {
  if (kind === 'said') return { text, marks };
  if (kind === 'subject') {
    const { name } = subject(which);
    // Found by another word for it: both, or the word found says nothing ("who", of Identity)
    const before = `${name} · `;
    return also ? { text: before + also.text, marks: also.marks.map((mark) => mark.map((at) => at + before.length)) } : { text: name, marks };
  }
  if (where === 'question') return { text: texts.questions[which], marks };
  if (where === 'summary') return { text: texts.summary, marks };
  if (where === 'subtitle') return { text: talk.subtitle, marks };
  // The title stands right beside it: the word alone
  const [from, to] = [marks[0][0], marks.at(-1)[1]];
  return { text: talk.title.slice(from, to), marks: marks.map((mark) => mark.map((at) => at - from)) };
}

/** The kind of place, in a word: "Asked in this talk", "Said at 2:26". */
function kindSaid({ kind, where, at }, words) {
  if (kind === 'question') return words.talk.asked;
  if (where === 'subtitle') return words.found.opened.under;
  return say(words.found.at[kind], { time: timeOf(at ?? 0) });
}

/**
 * Why a talk is here, always in one form: the kind of place in a word, and under it what was found there, two lines
 * at most, the word lit.
 * place, talk, text: the place (findsOf's best), the talk, and its questions and summary
 * large: the words found are what leads the card
 * most:  about how many letters are quoted at the most, fewer where its lines are short;  id: for what is described by it
 */
export function Why({ place, talk, text, large = false, most = 84, id, className }) {
  const { words, subject } = useTalksContext();
  const found = foundAt(place, talk, text, subject);
  const cut = useCutToFit(found.text, most);
  return (
    <span className={cx('why', className)} id={id}>
      <span className="why__kind t-body-s">
        {kindSaid(place, words)}
        <span className="visually-hidden">: </span>
      </span>
      <span className={cx('why__found', large ? 't-heading' : 't-statement-s')} lang={langOf(found.text)}>
        <span className="why__text" ref={cut.ref}>
          <Marked {...found} most={cut.most} before={Math.round(cut.most * 0.36)} />
        </span>
      </span>
    </span>
  );
}

/** That there is more, in words. */
export function useMoreSaid() {
  const { words } = useTalksContext();
  return (more) => (more > 1 ? say(words.found.opened.more, { n: more }) : more ? words.found.opened.one : words.card.details);
}
