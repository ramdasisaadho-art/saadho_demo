import { useRef } from 'react';
import { Tabs } from '#components/Tabs.jsx';
import { cx } from '#lib/cx.js';
import { Choices } from './Choices.jsx';
import { Sentence } from './Sentence.jsx';
import './sankalp-offer.css';

/**
 * Where one gives: once or every month, the sentence, and under it what the word that is open can be. The first screen has it, and the form.
 *   gift                 useSankalp's
 *   asking, setAsking    the word of the sentence that is open: 'amount' at first
 *   change(edit)         makes a change after which the sentence may be longer or shorter, and lets what is under it glide
 *   fieldRef, isFirst    the amount's <input>, and whether the keyboard begins here: on the amount, or on the choices that are open
 */
export function SankalpOffer({ id, form, giving, gift, asking, setAsking, change, fieldRef, isFirst, className }) {
  const word = useRef(null);
  const choices = `${id}-choices`;
  const error = form.errors.amount[gift.errors.amount];

  const ask = (what, el) => {
    word.current = el;
    setAsking(asking === what ? 'amount' : what);
  };
  const pick = (what, value, isDone) => {
    if (what === 'amount') return gift.pick(value);
    change(() => (what === 'cause' ? gift.changeCause(value) : gift.setMonths(value)));
    if (!isDone) return undefined;
    // The amounts stand there again, and the keyboard is back on the word
    setAsking('amount');
    word.current?.focus({ preventScroll: true });
    return undefined;
  };

  return (
    <Tabs
      className={cx('sankalp-offer', className)}
      items={gift.tabs.map((tab) => ({ id: tab, label: form.tabs[tab] }))}
      value={gift.tab}
      onChange={(tab) => {
        if (tab === gift.tab) return;
        change(() => {
          gift.changeTab(tab);
          setAsking('amount');
        });
      }}
      label={form.heading}
    >
      <div className="sankalp-offer__sentence" data-stay>
        <Sentence
          className="sankalp-offer__words"
          form={form}
          monthly={gift.tab === 'monthly'}
          cause={gift.summary.cause}
          amount={gift.amount}
          months={gift.months}
          asking={asking}
          onAsk={ask}
          controls={choices}
          field={{ gift, fieldRef, isFirst: isFirst && asking === 'amount', describedBy: `${id}-amount-error`, onWrite: () => setAsking('amount') }}
        />
      </div>
      <div className="sankalp-offer__choices" data-stay data-rise>
        <Choices id={choices} form={form} giving={giving} gift={gift} asking={asking} isFirst={isFirst} onPick={pick} onOwn={() => fieldRef.current.focus()} />
        <p className="sankalp-offer__error t-meta" id={`${id}-amount-error`} aria-live="polite">{error}</p>
      </div>
      {gift.tab === 'monthly' && (
        <p className="sankalp-offer__note arrive t-meta" data-stay>
          {gift.isMoved && `${form.cause.onceOnly} `}
          {form.amount.monthlyNote}
        </p>
      )}
    </Tabs>
  );
}
