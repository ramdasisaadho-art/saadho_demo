import { GreetingIcon } from '#components/icons/GreetingIcon.jsx';
import { cx } from '#lib/cx.js';

/** The small mark beside a question; invitation: the larger one over the invitation to ask. */
export const QuestionMark = ({ invitation, className }) =>
  invitation ? <GreetingIcon name="invitation" className={cx('icon-invitation', className)} /> : <GreetingIcon name="question" className={cx('icon-question', className)} />;
