import { Button } from '#components/Button.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import { SealedLetter } from './SealedLetter.jsx';
import './fold-thanks.css';

/** The end of an offering: the sealed letter, and the thanks under it. stage: 'folding' (its place is kept), 'laid', 'sealed' */
export function FoldThanks({ id, form, summary: { cause, amount, monthly }, stage, sealedRef, titleRef, onAgain }) {
  const { done } = form;
  return (
    <div className={cx('fold-thanks', stage === 'sealed' && 'is-said')}>
      <SealedLetter ref={sealedRef} className={cx('fold-thanks__letter', stage === 'folding' && 'is-awaited')} isSealed={stage === 'sealed'} />
      <h2 className="fold-thanks__title t-title-s" id={id} ref={titleRef} tabIndex={-1}>{done.title}</h2>
      <p className="fold-thanks__text t-body">{monthly ? done.monthly : done.text}</p>
      <p className="fold-thanks__gift t-statement-xs">{rupees(amount ?? 0)} · {cause.name}{monthly && `, ${form.amount.monthly}`}</p>
      <Button variant="text" className="fold-thanks__again" onClick={onAgain}>{done.again}</Button>
    </div>
  );
}
