import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import './walk-buttons.css';

/**
 * The buttons of a slide or a section: one that gives opens the form, one that leads away is a quiet link.
 * onGift(button, event): a press on one that gives;  giftRef: to the one that gives
 */
export function WalkButtons({ buttons, onGift, giftRef, centred = false, className }) {
  return (
    <div className={cx('dana-walk-buttons', centred && 'dana-walk-buttons--centred', className)}>
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} ref={giftRef} iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => onGift(button, e)}>
            {button.label}
          </Button>
        ) : (
          <MoreLink key={button.label} className="dana-walk-buttons__more" label={button.label} href={button.to} />
        ),
      )}
    </div>
  );
}
