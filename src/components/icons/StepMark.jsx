import { withIconDesign } from './iconDesign.jsx';
import { Ornament } from './Ornament.jsx';

/*
  The signs of what goes on step by step: one step, the one they lead to, and the line from one to the next. Ornaments of the brush, painted on,
  stretched and sized as those are (Ornament.jsx: drawn, stretch, className); a page's own marks may give it another flame.
*/

/** One of several: a step, or the row one is at. */
export const StepBead = withIconDesign((props) => <Ornament {...props} name="dot" />, 'stepBead');

/** Where they lead. */
export const StepFlame = withIconDesign((props) => <Ornament {...props} name="flame" />, 'stepFlame');

/** From one to the next. */
export const StepThread = withIconDesign((props) => <Ornament {...props} name="rule-l" />, 'stepThread');
