import { useEffect, useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import './line-cause.css';

/**
 * What the offering goes to: its name on the line, and on a press the others, on a small paper that comes up out of the name.
 * causes: [{ key, name }];  down: the paper opens under the name, where the line is at the top (a phone's sheet)
 */
export function LineCause({ label, causes, chosen, onChoose, down = false }) {
  const id = useId();
  const [isOpen, setOpen] = useState(false);
  const whole = useRef(null);
  const button = useRef(null);
  const list = useRef(null);

  function close() {
    if (list.current.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    setOpen(false);
  }

  // It closes as one leaves it. The keys are heard here, not by React, so that Escape closes only this and never the sheet round it
  useEffect(() => {
    if (!isOpen) return undefined;
    const box = whole.current;
    const leaves = (el) => el instanceof Element && !box.contains(el);
    const press = (e) => leaves(e.target) && setOpen(false);
    const goOn = (e) => leaves(e.relatedTarget) && setOpen(false);
    const keys = (e) => {
      const to = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (e.key !== 'Escape' && !to) return;
      e.preventDefault();
      e.stopPropagation();
      if (!to) {
        close();
        return;
      }
      const all = [...list.current.querySelectorAll('button')];
      const at = all.indexOf(document.activeElement);
      all[at < 0 ? all.findIndex((el) => el.getAttribute('aria-pressed') === 'true') : (at + to + all.length) % all.length]?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', press);
    box.addEventListener('focusout', goOn);
    box.addEventListener('keydown', keys);
    return () => {
      document.removeEventListener('pointerdown', press);
      box.removeEventListener('focusout', goOn);
      box.removeEventListener('keydown', keys);
    };
  }, [isOpen]);

  const { name } = causes.find(({ key }) => key === chosen);
  return (
    <div ref={whole} className="line-cause" data-open={isOpen || undefined} data-down={down || undefined}>
      <button ref={button} type="button" className="line-cause__button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
        <span className="line-cause__label t-meta">{label}</span>
        <span className="line-cause__name t-highlight">
          <span key={name} className="arrive">{name}</span>
          <PenIcon name="down" className="line-cause__sign" />
        </span>
      </button>
      <ul ref={list} id={id} className="line-cause__list" aria-label={label} inert={!isOpen}>
        {causes.map((cause) => (
          <li key={cause.key}>
            <button
              type="button"
              className="line-cause__one t-statement-s"
              aria-pressed={cause.key === chosen}
              onClick={() => {
                onChoose(cause.key);
                close();
              }}
            >
              {cause.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
