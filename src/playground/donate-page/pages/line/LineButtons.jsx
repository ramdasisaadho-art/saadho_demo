import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import './line-buttons.css';

/** The buttons of a section: one that gives opens the offering, one that leads away is a quiet word. onGift(button, pressed) */
export function LineButtons({ buttons, onGift }) {
  return (
    <div className="line-buttons">
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => onGift(button, e.currentTarget)}>{button.label}</Button>
        ) : (
          <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>
        ),
      )}
    </div>
  );
}
