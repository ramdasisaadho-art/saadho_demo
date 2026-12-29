import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import './warm-buttons.css';

/** The buttons of the words: the one that gives, and "Know More" beside it where there is room. onGift(button, event) */
export function WarmButtons({ buttons, onGift }) {
  return (
    <div className="warm-buttons">
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} onClick={(e) => onGift(button, e)} iconAfter={<ArrowIcon />}>{button.label}</Button>
        ) : (
          <MoreLink key={button.label} className="warm-buttons__more" label={button.label} href={button.to} />
        ),
      )}
    </div>
  );
}
