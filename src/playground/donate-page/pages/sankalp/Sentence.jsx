import { BrushMarks } from '#components/brushed/BrushMarks.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import { AmountField } from './AmountField.jsx';
import { Written } from './Written.jsx';
import './sentence.css';

// ₹
const [SIGN] = rupees(0);

/** "Each month I offer {amount} for {cause}, for {duration}." → [{ before: 'Each month I offer', slot: 'amount', after: '' }, { before: 'for', slot: 'cause', after: ',' }, …] */
function clausesOf(template) {
  const parts = template.split(/\{(\w+)\}/);
  const stopOf = (text) => text.match(/^[.,]*/)[0];
  return parts.flatMap((slot, i) => (i % 2 ? [{ slot, before: parts[i - 1].slice(i > 1 ? stopOf(parts[i - 1]).length : 0).trim(), after: stopOf(parts[i + 1]) }] : []));
}

/**
 * The gift as a sentence: "I offer ₹2,500 for Saadho Winter Seva." What can be changed is clay, on the brush's line, with a small sign to open it.
 *
 *   form              the words (words.form)
 *   monthly, cause, amount, months    what it says; cause is one of giving.causes, amount null while there is none
 *   onAsk(what, el)   a word was pressed: 'amount' | 'cause' | 'duration'. Without it nothing in the sentence is to press
 *   asking, controls  which of them is open now, and the id of the choices it opens
 *   field             the amount is written in the sentence itself: what AmountField takes. Without it the amount is a word to press too
 *   wish              its last words follow (words.form.sentence.wish). 'written': they are written as they come, and the full stop lights as a small flame
 * Its size is the parent's: a role on `className`.
 */
export function Sentence({ form, monthly, cause, amount, months, onAsk, asking, controls, field, wish, className }) {
  const clauses = clausesOf(form.sentence[monthly ? 'monthly' : 'once']);
  const says = {
    cause: { label: form.cause.label, name: cause.name, text: cause.within },
    duration: { label: form.duration.label, name: form.duration.options[months], text: form.duration.options[months] },
    amount: { label: form.amount.label, name: amount === null ? '' : rupees(amount), text: amount === null ? '' : rupees(amount).slice(1) },
  };
  const isLast = (i) => i === clauses.length - 1;
  return (
    <div className={cx('sankalp-sentence', className)}>
      {clauses.map(({ slot, before, after }, i) => {
        const stop = wish && isLast(i) ? ',' : after;
        const word = { ...says[slot], stop, onAsk: onAsk && ((el) => onAsk(slot, el)), isOpen: asking === slot, controls };
        return (
          <span key={slot} className="sankalp-sentence__clause">
            {slot === 'amount' ? (
              <>
                {before}{' '}
                <span className="sankalp-sentence__sum">
                  {SIGN}
                  {field ? <AmountField label={`${form.amount.label}, ${form.amount.currency}`} controls={controls} {...field} /> : <Word {...word} isSum />}
                </span>
              </>
            ) : (
              <>
                {before}{'\u00a0'}
                <Word {...word} />
              </>
            )}{' '}
          </span>
        );
      })}
      {wish && (
        <span className="sankalp-sentence__wish">
          {wish === 'written' ? <Written text={form.sentence.wish} /> : <Whole text={form.sentence.wish} />}
          {wish === 'written' ? (
            <>
              <span className="visually-hidden">.</span>
              <Ornament name="flame" className="sankalp-sentence__flame" />
            </>
          ) : '.'}
        </span>
      )}
      {/* A line for each line of words, wherever they break now. Anew where the sentence has other clauses */}
      <BrushMarks key={clauses.length} kind="under" marks=".sankalp-word__name:not(.sankalp-word__name--sum)" />
    </div>
  );
}

/** "well-being" stays on one line. */
const Whole = ({ text }) => text.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="sankalp-sentence__whole">{part}</span> : part));

/** A word of the sentence that can be changed. A span: a button's box would not break where the sentence does. */
function Word({ label, name, text, stop, onAsk, isOpen, controls, isSum }) {
  const press = onAsk && {
    role: 'button',
    tabIndex: 0,
    'aria-label': name ? `${label}: ${name}` : label,
    'aria-expanded': controls ? isOpen : undefined,
    'aria-controls': controls,
    'aria-haspopup': controls ? undefined : 'dialog',
    onClick: (e) => onAsk(e.currentTarget),
    onKeyDown: (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      onAsk(e.currentTarget);
    },
  };
  return (
    <span className={cx('sankalp-word', onAsk && 'sankalp-word--press', isOpen && 'is-open')} {...press}>
      <span className={cx('sankalp-word__name', isSum && 'sankalp-word__name--sum')}>
        <Written key={text} text={text} />
        {isSum && <BrushLine comes />}
      </span>
      <span className="sankalp-word__end">
        {stop}
        {onAsk && !isSum && <PenIcon name="down" className="sankalp-word__sign" />}
      </span>
    </span>
  );
}
