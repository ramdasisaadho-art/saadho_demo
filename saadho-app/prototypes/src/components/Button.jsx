import { cx } from '../lib/cx.js';
import { InkLine } from './icons/BrushIcons.jsx';
import './button.css';

/**
 * variant: primary | secondary | tint (clay wash in a clay outline: Donate) | light (on photos) | cream (on dark) | text
 *          (text draws its own hairline, InkLine)
 * iconAfter: usually <ArrowIcon />, which leans forward on hover
 * size: md | sm
 * pour / poured: (tint) clay can pour into the pill from the top, its leading edge the
 *   logo's wave, turning the word cream where it reaches; `poured` fills it. Donate, in
 *   the header (as its panel opens) and the phone menu (as you tap it). Parents may set
 *   its pace: --pour-in, --pour-out (button.css).
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  href,
  icon,
  iconAfter,
  pour = false,
  poured = false,
  className,
  children,
  ...rest
}) {
  const cls = cx('btn', `btn--${variant}`, `btn--${size}`, pour && poured && 'is-poured', className);
  const inner = (
    <>
      {icon}
      <span className="btn__label">{children}</span>
      {iconAfter}
      {variant === 'text' && <InkLine />}
      {/* The clay pour: a clay layer carrying its own cream word (button.css) */}
      {pour && (
        <span className="btn__pour" aria-hidden="true">
          <span>
            <span>{children}</span>
          </span>
        </span>
      )}
    </>
  );
  return href ? (
    <a className={cls} href={href} {...rest}>
      {inner}
    </a>
  ) : (
    <button type="button" className={cls} {...rest}>
      {inner}
    </button>
  );
}
