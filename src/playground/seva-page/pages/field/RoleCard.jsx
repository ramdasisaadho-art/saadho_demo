import { useId, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import '#components/more-link.css';
import { cx } from '#lib/cx.js';
import { RoleFacts } from './RoleFacts.jsx';
import { RoleSheet } from './RoleSheet.jsx';
import './role-card.css';

/**
 * An open role as a card of paper, which grows into the role's sheet at a press and which the sheet folds back into. The button is as large as the
 * card, so that the sheet comes out of all of it, and the keyboard's place is the card's own.
 * form: the application for this role;  wide: it is the only one, and lies across the page
 */
export function RoleCard({ role, words, form, wide = false }) {
  const id = `field-role${useId()}`;
  const head = useRef(null);
  const sheet = useRef(null);
  // Made at the first press, and kept: what one has written in its form is still there
  const [isMade, setMade] = useState(false);
  const [state, setState] = useState('closed');

  function open(e) {
    const from = { button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' };
    if (!isMade) flushSync(() => setMade(true));
    sheet.current.open(from);
  }

  return (
    <article className={cx('field-card', wide && 'field-card--wide')}>
      <div className="field-card__what">
        <div ref={head}>
          <p className="field-card__department t-label">{role.department}</p>
          <h3 className="field-card__title t-heading" id={`${id}-name`}>{role.title}</h3>
        </div>
        <p className="field-card__line field-card__rest t-body-s">{role.line}</p>
      </div>
      <RoleFacts className="field-card__facts field-card__rest" role={role} words={words} />
      <button
        type="button"
        className="field-card__open more-link t-meta"
        onClick={open}
        aria-haspopup="dialog"
        aria-controls={isMade ? id : undefined}
        aria-expanded={state === 'opening' || state === 'open'}
        aria-labelledby={`${id}-more ${id}-name`}
      >
        <span className="field-card__more t-strong" id={`${id}-more`}>
          {words.card.button} <ArrowIcon className="icon-arrow--sm" />
        </span>
      </button>
      {isMade && createPortal(
        <RoleSheet id={id} role={role} words={words} form={form} controllerRef={sheet} cardHead={head} onStateChange={setState} />,
        document.body,
      )}
    </article>
  );
}
