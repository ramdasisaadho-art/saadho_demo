import { Button } from '#components/Button.jsx';

/** A button of the page's words (words.js): it opens the giving, or leads away. onGift(button, element, isTouch); variant: of one that leads away */
export const GiftButton = ({ button, onGift, ref }) =>
  button.gift ? (
    <Button ref={ref} aria-haspopup="dialog" onClick={(e) => onGift(button, e.currentTarget, e.nativeEvent.pointerType === 'touch')}>{button.label}</Button>
  ) : (
    <Button variant="text" href={button.to}>{button.label}</Button>
  );
