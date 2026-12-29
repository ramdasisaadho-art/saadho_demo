import { Button } from '#components/Button.jsx';
import './gift-buttons.css';

/** The buttons of a part (words.…buttons): the one that gives, in clay, and what leads away beside it, in words. onGive(event, button) */
export const GiftButtons = ({ buttons, onGive, buttonRef }) => (
  <div className="sankalp-buttons">
    {buttons.map((button) =>
      button.gift ? (
        <Button key={button.label} ref={buttonRef} aria-haspopup="dialog" onClick={(e) => onGive(e, button)}>{button.label}</Button>
      ) : (
        <Button key={button.label} variant="text" href={button.to}>{button.label}</Button>
      ),
    )}
  </div>
);
