import { withIconDesign } from '#components/icons/iconDesign.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';

/** The small mark beside a question and the one above the invitation to ask. */
export const QuestionMark = withIconDesign(
  ({ className }) => <Ornament name="flame" className={className} />,
  ({ invitation }) => invitation ? 'invitation' : 'question',
);
