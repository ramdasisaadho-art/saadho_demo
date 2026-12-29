import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import './gold-buttons.css';

/**
 * The buttons of a slide or a section: one that gives opens the form, one that leads away is a quiet link in the colour of the words round it.
 * onGift(button, event): a press on one that gives;  giftRef: to the one that gives
 */
export function GoldButtons({ buttons, onGift, giftRef, className }) {
  return (
    <div className={cx('dana-gold-buttons', className)}>
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} ref={giftRef} iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => onGift(button, e)}>
            {button.label}
          </Button>
        ) : (
          <Button key={button.label} variant="text" href={button.to}>
            {button.label}
          </Button>
        ),
      )}
    </div>
  );
}
