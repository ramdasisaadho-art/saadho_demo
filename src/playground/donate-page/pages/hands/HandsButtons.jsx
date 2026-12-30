import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import './hands-buttons.css';

/** The buttons of the words: the one that gives, and "Know More" beside it. onGift(button, event);  quiet: the one that gives is only its words */
export function HandsButtons({ buttons, onGift, quiet = false, ref }) {
  return (
    <div className="hands-buttons" ref={ref}>
      {buttons.map((button) =>
        button.gift ? (
          <Button key={button.label} variant={quiet ? 'tint' : undefined} size={quiet ? 'sm' : undefined} onClick={(e) => onGift(button, e)} iconAfter={<ArrowIcon />}>{button.label}</Button>
        ) : (
          <MoreLink key={button.label} label={button.label} href={button.to} />
        ),
      )}
    </div>
  );
}
