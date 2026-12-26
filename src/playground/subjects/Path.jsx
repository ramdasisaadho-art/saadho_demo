import { Chooser } from './Chooser.jsx';
import './path.css';

const START = 'five';

/**
 * Step by step: the row asks one thing at a time. First its words gather into the five places; the one pressed goes
 * to the front, and what is in it follows it. Nothing unfolds but the row's own next lines.
 */
export function Path({ data, rest, open, show, chosen, choose, ...given }) {
  const places = data.places.map(({ key, name }) => ({ key, name, opens: true }));
  const place = data.places.find(({ key }) => key === open);
  const inside = place && [places.find(({ key }) => key === open), ...place.topics.flatMap((topic, i) => [{ ...topic, begins: i > 0 }, ...topic.tags])];
  return (
    <Chooser
      {...given}
      open={open}
      row={open === null ? rest.row : (inside ?? [...rest.all, ...places])}
      pen={inside ? open : rest.pen}
      toggle={() => show(open === null ? START : null)}
      close={() => show(null)}
      press={(key) => (places.some((one) => one.key === key) ? show(key === open ? START : key) : choose(key))}
      into={data.placeOf}
      className="path"
    />
  );
}
Path.steps = { opened: () => START, further: () => 'Mind and heart', most: () => 'Everyday life' };
