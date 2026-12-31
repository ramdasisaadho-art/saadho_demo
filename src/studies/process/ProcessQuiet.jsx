import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import './stepMarks.js';
import './process-quiet.css';

/** Try small beads on the same fine thread as the petals, or leave the words alone. */
export function ProcessQuiet({ variant, ...props }) {
  const beads = variant === 'beads';
  const markers = beads && props.steps.map((_, i) => (i === props.steps.length - 1 ? 'step-dab' : 'step-ring'));
  const className = beads ? 'process-line--fine process-line--beads' : 'process-line--words';
  return <ProcessLine {...props} ground markers={markers} className={className} />;
}
