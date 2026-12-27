import { doored } from '#components/talks/read/Doored.jsx';
// The evening's colours, as the studies have them: a stand-in, until the valley that goes from day to night is there
import '#studies/talk/dusk.css';

/** A sheet as a way of reading, by day and by night: { valley, dusk }, by the names of what it is read under (skies.css). */
export function inBothLights(Sheet) {
  const Night = (given) => <Sheet {...given} sky="dusk" />;
  return { valley: doored(Sheet), dusk: doored(Night) };
}
