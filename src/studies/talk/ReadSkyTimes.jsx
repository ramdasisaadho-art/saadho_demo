import { ReadSky } from '#components/talks/read/ReadSky.jsx';

/** The page's own way of reading, with the times of what is said in the margin (`hasTimes`, components/talks/read/sheet/FlowSheet.jsx). */
export const ReadSkyTimes = (given) => <ReadSky {...given} hasTimes />;
ReadSkyTimes.hasDoor = true;
