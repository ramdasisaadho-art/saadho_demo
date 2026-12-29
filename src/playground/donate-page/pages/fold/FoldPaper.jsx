import { cx } from '#lib/cx.js';
import './fold-paper.css';

/**
 * A sheet of folded paper: panels one under another (or beside one another: `across`, from 900 px), between them creases that are nothing but
 * light: a soft shade before each, a little white after it. The paper lies in a layer of its own behind the words, which are never cut or leant.
 *
 *   <FoldPaper><FoldPanel lean="out">…</FoldPanel><FoldPanel lean="in">…</FoldPanel></FoldPaper>
 */
export function FoldPaper({ as: Tag = 'div', across = false, className, children, ...rest }) {
  return (
    <Tag className={cx('fold-paper', across && 'fold-paper--across', className)} {...rest}>
      {children}
    </Tag>
  );
}

/** One panel. lean: which way its side edges go, 'out' (narrower at its foot) or 'in'; without, they are straight. dim: it lies in the shade. */
export function FoldPanel({ as: Tag = 'div', lean, dim = false, className, children, ...rest }) {
  return (
    <Tag className={cx('fold-panel', lean && `fold-panel--${lean}`, dim && 'fold-panel--dim', className)} {...rest}>
      <span className="fold-panel__paper" aria-hidden="true" />
      {children}
    </Tag>
  );
}
