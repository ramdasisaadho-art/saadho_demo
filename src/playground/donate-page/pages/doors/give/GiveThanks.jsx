import { useLayoutEffect, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { rupees } from '../../../given/giving.js';
import './give-thanks.css';

/**
 * The thanks, on the photograph, which is all there is of the sheet now. On a laptop that keeps the height the form had, so nothing of it moves;
 * on a phone it takes the photograph's own (--doors-whole-high).
 */
export function GiveThanks({ id, gift, form, titleRef, isStacked, sheet, onAgain }) {
  const place = useRef(null);
  const { cause, amount, monthly } = gift.summary;
  // Before the sheet measures itself for its new shape
  useLayoutEffect(() => {
    const { card, dialog, sheet: was } = sheet.current;
    const high = isStacked ? parseFloat(getComputedStyle(dialog).getPropertyValue('--doors-whole-high')) : was.h;
    const others = card.offsetHeight - place.current.offsetHeight;
    place.current.style.minHeight = `${high - others}px`;
  }, [isStacked, sheet]);
  return (
    <div className="doors-thanks" ref={place} role="status">
      <h2 className="doors-thanks__title t-title-s" id={id} ref={titleRef} tabIndex={-1} data-rise>{form.done.title}</h2>
      <p className="doors-thanks__given t-highlight" data-rise>
        {cause.name} · <span className="doors-thanks__sum">{rupees(amount)}{monthly && ` ${form.amount.monthly}`}</span>
      </p>
      <p className="doors-thanks__text t-body" data-rise>{monthly ? form.done.monthly : form.done.text}</p>
      <div className="doors-thanks__again" data-rise>
        <Button variant="text" onClick={onAgain}>{form.done.again}</Button>
      </div>
    </div>
  );
}
