import { FlowSheet } from '#components/talks/read/sheet/FlowSheet.jsx';
import { inBothLights } from './lights.jsx';

/** The page's own way, with the times of what is said in the margin; it is in the page's study too (studies/talk/ReadSkyTimes.jsx). */
export const ReadTimes = inBothLights((given) => <FlowSheet {...given} hasTimes />);
