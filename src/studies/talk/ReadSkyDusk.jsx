import { doored } from '#components/talks/read/Doored.jsx';
import { FlowSheet } from '#components/talks/read/sheet/FlowSheet.jsx';
import './read-sky-dusk.css';

/** The page's own way of reading (components/talks/read/ReadSky.jsx), by the evening's light. */
export const ReadSkyDusk = doored((given) => <FlowSheet {...given} sky="dusk" />);
