import './size-sign.css';

/** How much of a page a part is, drawn as a small window: 'Mark', 'Part', 'Section' or 'Whole screen'. */
export const SizeSign = ({ size }) => <span className="size-sign" data-size={size} aria-hidden="true" />;
