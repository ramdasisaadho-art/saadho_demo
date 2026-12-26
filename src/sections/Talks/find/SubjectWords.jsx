import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './subject-words.css';

/**
 * Subjects as words standing in a picture, where a chip's paper would cover it: each a name in the
 * serif, the chosen one underlined by the brush.
 * subjects: [{ key, name, count, on, link }];  counts: say how many talks each has
 * backTo:   the link of the chosen one, pressed again, or what it changes in its own ({ onClick })
 * fit:      in one line, the keys of those that have room there (useWordsThatFit): the others stand unseen
 * children: what stands after them, an <li>;  ref: the list
 * role:     the words' role of type;  closes: the chosen one has a ×, where its head shows it
 */
export function SubjectWords({ subjects, counts = false, backTo, role = 't-heading', closes = false, fit, children, className, ref }) {
  return (
    <ul className={cx('subject-words', className)} ref={ref}>
      {subjects.map(({ key, name, count, on, link }) => (
        <li key={key} data-key={key} data-out={(fit && !fit.includes(key)) || undefined}>
          <a className={cx('subject-words__word', role, on && 'is-on')} {...link} {...(on && backTo && { ...backTo, 'aria-current': 'true' })}>
            <span className="subject-words__name">
              {name}
              <BrushLine />
            </span>
            {counts && <span className="subject-words__count t-body-s">{count}</span>}
            {closes && on && <PenIcon name="close" />}
          </a>
        </li>
      ))}
      {children}
    </ul>
  );
}
