import { cx } from '../lib/cx.js';
import { Button } from './Button.jsx';
import { ArrowIcon } from './icons/BrushIcons.jsx';
import './closing-call.css';

/**
 * A page's last word, on the plain paper: one short line (in the title's voice, as the page's
 * last section), a quiet note (the lede's) and the call, with room above and below. It sits
 * between a dark section and the painted footer, so the painting's sky always follows paper.
 * text, note?, cta?: { label, href }, after?: a quiet line under the call (the deadline)
 * mark?: something small set over the line (a program's lit flame: ProgramClosing); it spaces
 *        itself. Left out, the call is the words alone.
 */
export function ClosingCall({ text, note, cta, after, mark, className }) {
  return (
    <section className={cx('closing-call', className)}>
      <div className="container closing-call__inner">
        {mark}
        <p className="closing-call__text t-title">{text}</p>
        {note && <p className="closing-call__note t-lede">{note}</p>}
        {cta && (
          <div className="closing-call__cta">
            <Button href={cta.href} iconAfter={<ArrowIcon />}>
              {cta.label}
            </Button>
          </div>
        )}
        {after && <p className="closing-call__after t-body-s">{after}</p>}
      </div>
    </section>
  );
}
