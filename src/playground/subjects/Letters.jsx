import { Chooser } from './Chooser.jsx';
import { Word } from './Word.jsx';
import './letters.css';

const START = 'letters';
const first = ({ name }) => name[0];

/** A letter's words begin under it, or as near as there is room for all of them in one line. */
function standUnder(list) {
  if (!list) return;
  const words = [...list.children];
  const letter = list.parentElement.querySelector('.chooser__row > .is-open');
  list.style.paddingLeft = 0;
  const { left, width } = list.getBoundingClientRect();
  const takes = words.reduce((sum, word) => sum + word.offsetWidth, 0);
  const at = letter.getBoundingClientRect();
  list.style.paddingLeft = `${Math.max(0, Math.min(at.left + at.width / 2 - left - 18, width - takes - 1))}px`;
}

/**
 * By its first letter, as in a book's index: each of the row's words draws together into its letter, the other
 * letters come between, and one letter's words stand under it.
 */
export function Letters({ data, rest, open, show, chosen, choose, ...given }) {
  const all = data.all.toSorted((a, b) => a.name.localeCompare(b.name));
  const letters = [...new Set(all.map(first))].map((letter) => ({ key: letter, name: letter, opens: true }));
  const isLetter = (key) => key.length === 1;
  return (
    <Chooser
      {...given}
      open={open}
      row={open === null ? rest.row : letters}
      pen={open === null ? rest.pen : open === START ? chosen && first(data.one(chosen)) : open}
      toggle={() => show(open === null ? START : null)}
      close={() => show(null)}
      press={(key) => (isLetter(key) ? show(key === open ? START : key) : choose(key))}
      into={(key) => (data.one(key) ? first(data.one(key)) : null)}
      className="letters"
    >
      {(go) =>
        letters.map(({ key }) => (
          <ul key={key} ref={key === open ? standUnder : undefined} className="letters__one" data-away={key !== open || undefined} inert={key !== open}>
            {all.filter((one) => first(one) === key).map((one) => (
              <Word key={one.key} item={one} on={one.key === chosen} onPress={go} />
            ))}
          </ul>
        ))
      }
    </Chooser>
  );
}
Letters.steps = { opened: () => START, further: () => 'G', most: () => 'S' };
