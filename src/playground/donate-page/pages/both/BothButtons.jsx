import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import './both-buttons.css';

/** The buttons of the words: the one that gives, and "Know More" beside it. onGift(button, event) */
export function BothButtons({ buttons, onGift, className = '' }) {
  return (
    <div className={`both-buttons ${className}`}>
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} onClick={(e) => onGift(button, e)} iconAfter={<ArrowIcon />}>{button.label}</Button>
        ) : (
          <MoreLink key={button.label} className="both-buttons__more" label={button.label} href={button.to} />
        ),
      )}
    </div>
  );
}
