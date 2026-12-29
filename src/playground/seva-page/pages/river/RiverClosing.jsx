import { Emblem } from '#components/icons/Emblem.jsx';
import { ClosingCall } from '#sections/Closing/ClosingCall.jsx';
import './river-closing.css';

/** The last words, under the waves of karma yoga's emblem. words: `closing` */
export const RiverClosing = ({ words: { heading, line, button } }) => (
  <ClosingCall mark={<Emblem name="karma" className="seva-river-closing__mark" />} text={heading} note={line} cta={{ label: button.label, href: button.to }} />
);
