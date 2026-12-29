import { Emblem } from '#components/icons/Emblem.jsx';
import { ClosingCall } from '#sections/Closing/ClosingCall.jsx';
import { BrushTitle } from './BrushTitle.jsx';
import './brush-closing.css';

/** The page's last words, on the paper the footer is painted on. */
export const BrushClosing = ({ words: { heading, line, button } }) => (
  <ClosingCall
    mark={<Emblem name="seva" className="seva-brush-closing__emblem" />}
    text={<BrushTitle>{heading}</BrushTitle>}
    note={line}
    cta={{ label: button.label, href: button.to }}
  />
);
