import { useEffect, useId, useRef, useState } from 'react';
import './name-field.css';

/**
 * A small field for a look's name. label: what it asks for;  press: the word on its button;  name: what stands in it at first
 * onGive(name): keeps it; returns { wrong } where it can't, in words that are shown;  onGiveUp(): Escape, or the button beside
 */
export function NameField({ label, press, name = '', onGive, onGiveUp }) {
  const id = useId();
  const field = useRef(null);
  const [wrong, setWrong] = useState(null);
  const isBusy = useRef(false);
  useEffect(() => field.current.select(), []);

  const give = async (e) => {
    e.preventDefault();
    if (isBusy.current) return;
    isBusy.current = true;
    const answer = await onGive(field.current.value.trim());
    isBusy.current = false;
    if (!answer?.wrong) return;
    setWrong(answer.wrong);
    field.current?.focus();
  };
  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onGiveUp();
  };
  return (
    <form className="name-field" onSubmit={give} onKeyDown={onKeyDown}>
      <label className="visually-hidden" htmlFor={id}>{label}</label>
      <input id={id} ref={field} className="name-field__field t-meta" placeholder={label} defaultValue={name} maxLength={60} autoComplete="off" enterKeyHint="done" aria-invalid={Boolean(wrong)} aria-describedby={wrong ? `${id}-wrong` : undefined} onChange={() => setWrong(null)} />
      <button type="submit" className="tool__press name-field__press t-meta">{press}</button>
      <button type="button" className="tool__press tool__quiet t-meta" onClick={onGiveUp}>Cancel</button>
      {wrong && <p id={`${id}-wrong`} className="name-field__wrong t-meta" role="alert">{wrong}</p>}
    </form>
  );
}
