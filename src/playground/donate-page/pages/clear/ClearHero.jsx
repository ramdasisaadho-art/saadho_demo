import { useEffect, useId, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { Facts } from '../../given/Facts.jsx';
import './clear-hero.css';

/**
 * The left page: what this is and how one gives, in one calm group, and at its foot, quieter, the names of what one can give to. Press one, and its line and
 * its button come in the place of the page's own; pressed again, it lets go. The title never moves.
 * hero: words.hero;  button: the one that belongs to no single cause;  cause: the key of the one chosen, or null, onCause(key) asks for another
 */
export function ClearHero({ hero: { title, second, slides, label, note }, button, cause, onCause, onFocus }) {
  const id = useId();
  // ("to" stands with the name after it, wherever the line breaks)
  return (
    <section className="clear-hero" aria-labelledby={id} onFocus={onFocus}>
      <div className="container clear-spread">
        <div className="clear-hero__page">
          <h1 className="clear-hero__title t-display" id={id}>{title.replace(' to ', ' to\u00a0')}</h1>
          <div className="clear-calls" aria-live="polite">
            <Call buttons={[button]} note={note} isOn={!cause}>
              <p className="clear-call__second t-title-s">{second}</p>
            </Call>
            {slides.map(({ key, line, lineOr, last, facts, buttons }) => (
              <Call key={key} buttons={buttons} note={note} isOn={key === cause}>
                <p className="clear-call__line t-body">{lineOr ?? line}</p>
                {last && <p className="clear-call__small t-meta">{last}</p>}
                {facts && <Facts facts={facts} whole className="clear-call__small t-meta" />}
              </Call>
            ))}
          </div>
          <Names slides={slides} label={label} cause={cause} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/** What stands under the title: the page's second voice, or a cause's line; then its button, and the note that belongs to it. */
function Call({ children, buttons, note, isOn }) {
  return (
    <div className="clear-call" data-on={isOn || undefined} inert={!isOn}>
      {children}
      <div className="clear-call__buttons">
        {buttons.map(({ label, to }) =>
          to ? (
            <Button key={label} variant="text" className="clear-call__more" href={to}>{label}</Button>
          ) : (
            <Button key={label} iconAfter={<ArrowIcon />}>{label}</Button>
          ),
        )}
      </div>
      <p className="clear-call__note t-meta">{note}</p>
    </div>
  );
}

/** What one can give to. On a phone the names are one row that is drawn along, and the one chosen comes into the middle of it. */
function Names({ slides, label, cause, onCause }) {
  const row = useRef(null);
  useEffect(() => {
    const name = row.current.querySelector('[aria-pressed="true"]');
    const room = row.current.clientWidth;
    if (name && row.current.scrollWidth > room) row.current.scrollTo({ left: name.offsetLeft - (room - name.offsetWidth) / 2, behavior: 'smooth' });
  }, [cause]);
  return (
    <div className="clear-names no-bar" role="group" aria-label={label} ref={row}>
      {slides.map(({ key, title }) => (
        <button key={key} type="button" className="clear-names__name t-statement-s" aria-pressed={key === cause} onClick={() => onCause(key === cause ? null : key)}>
          <span>{title}<BrushLine /></span>
          <ArrowIcon className="clear-names__arrow" />
        </button>
      ))}
    </div>
  );
}
