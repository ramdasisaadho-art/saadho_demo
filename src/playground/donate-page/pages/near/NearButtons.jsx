import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import './near-buttons.css';

/** The buttons of the words: the one that gives, and the way to more. onGift(button, event);  buttonRef: the one that gives */
export function NearButtons({ buttons, onGift, buttonRef, className = '' }) {
  return (
    <div className={`near-buttons ${className}`}>
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} ref={buttonRef} onClick={(e) => onGift(button, e)} iconAfter={<ArrowIcon />}>{button.label}</Button>
        ) : (
          <MoreLink key={button.label} className="near-buttons__more" label={button.label} href={button.to} />
        ),
      )}
    </div>
  );
}
