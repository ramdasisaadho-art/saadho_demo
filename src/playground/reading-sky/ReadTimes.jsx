import { doored } from '#components/talks/read/Doored.jsx';
import { FlowSheet } from '#components/talks/read/sheet/FlowSheet.jsx';

/** The page's own way, with the times of what is said in the margin; it is in the page's study too (studies/talk/ReadSkyTimes.jsx). */
export const ReadTimes = doored((given) => <FlowSheet {...given} hasTimes />);
