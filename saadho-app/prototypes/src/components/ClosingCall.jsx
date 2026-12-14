import { Button } from './Button.jsx';
import { ArrowIcon } from './icons/BrushIcons.jsx';
import './closing-call.css';

/**
 * A page's last word, on the plain paper: one short line, a quiet note and the call, with
 * room above and below. It sits between a dark section and the painted footer, so the
 * painting's sky always follows paper.
 * text, note?, cta?: { label, href }
 */
export function ClosingCall({ text, note, cta }) {
  return (
    <section className="closing-call">
      <div className="container closing-call__inner">
        <p className="closing-call__text t-statement-m">{text}</p>
        {note && <p className="closing-call__note t-body">{note}</p>}
        {cta && (
          <div className="closing-call__cta">
            <Button href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
