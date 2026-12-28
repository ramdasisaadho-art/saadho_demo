import { Ornament } from '#components/icons/Ornament.jsx';
import './between-margin.css';

/** One long, thin stroke in the margin, beside the name of a large part. What it is given: ../ArticlePart.jsx. */
export const BetweenMargin = ({ drawn }) => <Ornament name="rule-l" stretch drawn={drawn} className="between-margin" />;
