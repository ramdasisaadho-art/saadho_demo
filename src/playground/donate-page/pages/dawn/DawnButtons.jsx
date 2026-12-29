import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import './dawn-buttons.css';

/** The buttons of a section, in its middle: what opens the giving in clay, what leads away as a quiet word beside it (under it on a phone). `buttonRef` goes to the first. */
export function DawnButtons({ buttons, onGift, buttonRef, className }) {
  return (
    <div className={cx('dawn-buttons', className)}>
      {buttons.map((button, i) =>
        button.gift ? (
          <Button key={button.label} ref={i ? undefined : buttonRef} iconAfter={<ArrowIcon />} onClick={() => onGift(button)}>{button.label}</Button>
        ) : (
          <MoreLink key={button.label} label={button.label} href={button.to} className="dawn-buttons__more" />
        ),
      )}
    </div>
  );
}
