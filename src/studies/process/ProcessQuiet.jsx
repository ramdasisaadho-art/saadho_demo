import { growthOf } from '#components/icons/growth.js';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import { PETALS } from './stepMarks.js';
import './process-quiet.css';

/** Keep the painting, type and order of the page. Try just the marks beside the labels. */
export function ProcessQuiet({ variant, ...props }) {
  const count = props.steps.length;
  const markers = {
    petals: growthOf(count, PETALS),
    beads: props.steps.map((_, i) => (i === count - 1 ? 'step-dab' : 'step-ring')),
    words: false,
  };
  return (
    <ProcessLine
      {...props}
      ground
      drawings={undefined}
      markers={markers[variant]}
      className={`process-quiet process-quiet--${variant}`}
    />
  );
}
