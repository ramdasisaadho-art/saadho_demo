import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';

/** A button of the page's words: one that gives leads to the giving (onGive), another leads away and is only a line. */
export function GiftButton({ button, onGive }) {
  if (!button.gift) return <Button variant="text" href={button.to}>{button.label}</Button>;
  return (
    <Button iconAfter={<ArrowIcon />} onClick={() => onGive(button)}>
      {button.label}
    </Button>
  );
}
