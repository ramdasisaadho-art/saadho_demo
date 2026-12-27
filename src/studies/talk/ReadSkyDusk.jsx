import { doored } from '#components/talks/read/Doored.jsx';
import { SkySheet } from '#components/talks/read/sheet/SkySheet.jsx';
import './dusk.css';
import './read-sky-dusk.css';

/** The page's own way of reading (components/talks/read/ReadSky.jsx), under the evening's valley. */
export const ReadSkyDusk = doored((given) => <SkySheet {...given} sky="dusk" />);
