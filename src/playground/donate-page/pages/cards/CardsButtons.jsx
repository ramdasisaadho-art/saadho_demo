import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './cards-buttons.css';

/** The buttons of a section: one that gives opens the form, one that leads away is a quiet word. onGift(button, event);  giftRef: to the one that gives */
export function CardsButtons({ buttons, onGift, giftRef }) {
  return (
    <div className="dana-cards-buttons">
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} ref={giftRef} iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => onGift(button, e)}>{button.label}</Button>
        ) : (
          <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>
        ),
      )}
    </div>
  );
}
