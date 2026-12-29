import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './open-buttons.css';

/**
 * The buttons of a slide or a section: one that gives opens the giving (or leads down to it, in an opened photograph); one that leads away is a quiet link.
 * onGift(button, event);  giftRef: to the one that gives
 */
export function OpenButtons({ buttons, onGift, giftRef }) {
  return (
    <div className="dana-open-buttons">
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} ref={giftRef} iconAfter={<ArrowIcon />} onClick={(e) => onGift(button, e)}>{button.label}</Button>
        ) : (
          <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>
        ),
      )}
    </div>
  );
}
