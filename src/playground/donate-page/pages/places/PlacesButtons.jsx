import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import './places-buttons.css';

/**
 * The buttons of a slide or a section: one that gives opens the giving, one that leads away is a quiet link.
 * onGift(button, event);  giftRef: to the one that gives
 */
export function PlacesButtons({ buttons, onGift, giftRef, className }) {
  return (
    <div className={cx('places-buttons', className)}>
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} ref={giftRef} iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => onGift(button, e)}>
            {button.label}
          </Button>
        ) : (
          <MoreLink key={button.label} className="places-buttons__more" label={button.label} href={button.to} />
        ),
      )}
    </div>
  );
}
