import { InkLine } from './icons/BrushIcons.jsx';
import './button.css';

/**
 * variant: primary | secondary | tint (clay wash in a clay outline: Donate) | light (on photos) | cream (on dark) | text
 *          (text draws its own hairline, InkLine)
 * iconAfter: usually <ArrowIcon />, which leans forward on hover
 * size: md | sm
 * Renders an <a> when `href` is given, otherwise a <button>.
 */
export function Button({ variant = 'primary', size = 'md', href, icon, iconAfter, className = '', children, ...rest }) {
  const cls = `btn btn--${variant} btn--${size} ${className}`.trim();
  const inner = (
    <>
      {icon}
      <span>{children}</span>
      {iconAfter}
      {variant === 'text' && <InkLine />}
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
