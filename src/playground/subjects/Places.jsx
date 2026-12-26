import { Chooser } from './Chooser.jsx';
import { Word } from './Word.jsx';
import './places.css';

/** Where one begins who has chosen nothing: with what people come with. */
const BEGINS = 'Mind and heart';

/**
 * By place: the row's words gather into the five places, and one place at a time is unfolded under them, a line to
 * each of its topics.
 */
export function Places({ data, rest, open, show, chosen, choose, ...given }) {
  const places = data.places.map(({ key, name }) => ({ key, name, opens: true }));
  const isPlace = (key) => places.some((place) => place.key === key);
  return (
    <Chooser
      {...given}
      open={open}
      row={open === null ? rest.row : [...rest.all, ...places]}
      pen={open ?? rest.pen}
      toggle={() => show(open === null ? Places.steps.opened(data, chosen) : null)}
      close={() => show(null)}
      press={(key) => (isPlace(key) ? show(key === open ? null : key) : choose(key))}
      into={data.placeOf}
      className="places"
    >
      {(go) =>
        data.places.map((place) => (
          <div key={place.key} className="places__one" data-away={place.key !== open || undefined} inert={place.key !== open}>
            {place.topics.map((topic) => (
              <div key={topic.key} className="places__topic">
                {[[topic], topic.tags].map((ones) => (
                  <ul key={ones[0].key} className="places__words">
                    {ones.map((one) => (
                      <Word key={one.key} item={one} on={one.key === chosen} onPress={go} />
                    ))}
                  </ul>
                ))}
              </div>
            ))}
          </div>
        ))
      }
    </Chooser>
  );
}
Places.steps = { opened: (data, chosen) => (chosen && data.placeOf(chosen)) || BEGINS, further: () => 'Life’s questions', most: () => 'Everyday life' };
