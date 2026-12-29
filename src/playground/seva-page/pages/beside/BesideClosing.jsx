import { ClosingCall } from '#sections/Closing/ClosingCall.jsx';

/** The last words, on the paper across the whole page: the pane has ended. words: `closing` */
export const BesideClosing = ({ words: { heading, line, button } }) => <ClosingCall text={heading} note={line} cta={{ label: button.label, href: button.to }} />;
