import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import './time-head.css';

/**
 * The name of a time over its films, a year or a month: small, in rust, and from it the brush's thin line to the list's edge.
 * What stands at the list's foot becomes it: its parts say what they are (data-becomes; rests/becomes.js).
 * as:       its element;  name: "2025", "October"
 * opens:    (name) => what the name stands in, where it can be pressed
 * children: more, for whoever hears it read
 */
export const TimeHead = ({ as: Tag = 'p', name, opens = (own) => own, className, children, ...rest }) => (
  <Tag className={cx('time-head', className)} {...rest}>
    {opens(<span className="time-head__name t-statement-s" data-becomes="name">{name}</span>)}
    <span className="time-head__rule" data-becomes="rule"><Ornament name="rule-l" stretch /></span>
    {children}
  </Tag>
);
