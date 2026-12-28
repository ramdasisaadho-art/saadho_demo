import { TalkStill } from '#components/talks/TalkStill.jsx';
import { pageWords, talk } from '../tools/shared/talkToRead.js';
import { write } from '../tools/address.js';
import { FilmMark } from './FilmMark.jsx';
import { films } from '#studies/icons/filmMarks.js';
import { useDrawing } from './useDrawing.js';
import './film-choices.css';

const pairs = { before: { title: 'Fine pen' }, ...films };
const dark = { id: 'kali-maa-ki-tasveer-ghar-mein' };

export function FilmChoices() {
  const [play, setPlay] = useDrawing('play', pairs, 'screen');
  const [theater, setTheater] = useDrawing('theater', pairs, 'screen');
  const [label, setLabel] = useDrawing('label', { light: true, dark: true }, 'light');
  const selected = { play, theater };
  return (
    <div className="film-choices">
      <section aria-label="Choose signs">
        <div className="film-choices__row t-label"><span>Pair</span><span>Play</span><span>Theater</span></div>
        {Object.entries(pairs).map(([id, { title }]) => (
          <div className="film-choices__row t-body-s" key={id}>
            <button aria-label={`${title} pair`} aria-pressed={play === id && theater === id} onClick={() => write({ play: id, theater: id })}>
              {title}
            </button>
            {['play', 'theater'].map((kind) => (
              <button
                key={kind}
                aria-label={`${title}, ${kind}`}
                aria-pressed={selected[kind] === id}
                onClick={() => (kind === 'play' ? setPlay : setTheater)(id)}
              >
                <FilmMark variant={id} kind={kind} size={44} />
                <span className="film-choices__small"><FilmMark variant={id} kind={kind} /></span>
              </button>
            ))}
          </div>
        ))}
        <button className="film-choices__swap t-body-s" onClick={() => setLabel(label === 'light' ? 'dark' : 'light')}>
          Move the Theater label to the {label === 'light' ? 'dark' : 'light'} photo
        </button>
      </section>
      <section className="film-choices__stills" aria-label="Talk previews">
        {[talk, dark].map((item) => {
          const named = item === talk ? label === 'light' : label === 'dark';
          return (
            <TalkStill key={item.id} talk={item} done={item === talk ? 23 : 4} soon>
              <span className="film-choices__signs t-meta">
                <span className="film-choices__play"><FilmMark variant={play} kind="play" /></span>
                <span className="film-choices__theater">
                  <FilmMark variant={theater} kind="theater" />
                  {named && <span>{pageWords.theater.name}</span>}
                </span>
              </span>
            </TalkStill>
          );
        })}
      </section>
    </div>
  );
}
