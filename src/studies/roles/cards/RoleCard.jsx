import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import '#components/more-link.css';
import { cx } from '#lib/cx.js';
import { RoleFacts } from './RoleFacts.jsx';
import { RoleSheet } from './RoleSheet.jsx';
import './role-card.css';

/**
 * An open role as a card of paper, which grows into the role's sheet at a press and which the sheet folds back into. The button is as large as the
 * card, so that the sheet comes out of all of it, and the keyboard's place is the card's own. What goes along with the paper says so, data-goes.
 * where: what the place is called, where the role is done;  form: the application for this role;  wide: it is the only one, and lies across the page
 * isOpen: its sheet is, or is on its way there;  onOpen(), onClose(): the card was pressed; the sheet was closed
 */
export function RoleCard({ role, words, where, form, wide = false, isOpen, onOpen, onClose }) {
  const { key, department, title, line } = role;
  const id = `roles-cards-sheet-${key}`;
  const card = useRef(null);
  const button = useRef(null);
  const sheet = useRef(null);
  const isTouch = useRef(false);
  // Made as it is opened first, and kept: what one has written in its form is still there
  const [isMade, setMade] = useState(false);
  if (isOpen && !isMade) setMade(true);

  useEffect(() => {
    if (!isMade) return;
    if (isOpen) sheet.current.open({ button: button.current, corner: parseFloat(getComputedStyle(button.current).borderTopLeftRadius), touch: isTouch.current });
    else sheet.current.close();
  }, [isMade, isOpen]);

  function open(e) {
    isTouch.current = e.nativeEvent.pointerType === 'touch';
    onOpen();
  }

  return (
    <article ref={card} className={cx('roles-cards-card', wide && 'roles-cards-card--wide')} id={key} aria-labelledby={`${key}-name`}>
      <div className="roles-cards-card__what">
        <div data-goes="name">
          <p className="roles-cards-card__department t-label">{department}</p>
          <h3 className="roles-cards-card__title t-heading" id={`${key}-name`}>{title}</h3>
        </div>
        {line && <p className="roles-cards-card__line t-body-s" data-goes="line">{line}</p>}
      </div>
      <RoleFacts className="roles-cards-card__facts" role={role} where={where} words={words.card} data-goes="facts" />
      <button
        type="button"
        ref={button}
        className="roles-cards-card__open more-link t-meta"
        onClick={open}
        aria-haspopup="dialog"
        aria-controls={isMade ? id : undefined}
        aria-expanded={isOpen}
        aria-labelledby={`${key}-more ${key}-name`}
      >
        <span className="t-strong" id={`${key}-more`} data-goes="more">
          {words.card.button} <ArrowIcon className="icon-arrow--sm" />
        </span>
      </button>
      {isMade && createPortal(
        <RoleSheet id={id} role={role} wide={wide} words={words} where={where} form={form} controllerRef={sheet} cardRef={card} onClosing={() => isOpen && onClose()} />,
        document.body,
      )}
    </article>
  );
}
