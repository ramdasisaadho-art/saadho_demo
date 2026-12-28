import { useRef } from 'react';
import { OpeningRow } from '#components/rows/OpeningRow.jsx';
import { langOf, metaOf, say } from '#lib/talks/tell.js';
import { Film } from '../Film.jsx';
import { useTalksContext } from '../TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '../TalkWords.jsx';
import { useRowWay } from './useRowWay.jsx';
import './talk-opening.css';

const asItIs = (drawn) => drawn;

/**
 * A talk as a row that opens where it stands (rows/OpeningRow.jsx): its film, and all that is told of it, with nothing cut.
 * talk:    with its summary and questions, and `face`, how far across its picture the face is (lib/talks/faces.js)
 * href:    its page;  open, onTurn(id): useOpenRows's;  soon: it is on screen as the page opens
 * useWay:  the hook that says how it is watched, the site's own if not said. It is given { talk, isOpen, open(), box: a ref to what its film lies in }
 *          and returns film, the props of its <Film>, and any of
 *            sign      on the open row's film, beside the sign that plays
 *            line      after the words of its small line
 *            told(it)  draws what is told of it, its summary and its questions
 *            isUp      its film is over the page, in the theater;  theater: what is drawn with the row, but not in it
 *            over, under(line)   as the row takes them
 */
export function TalkOpening({ talk, href = `/talks/${talk.id}`, open, soon, onTurn, useWay = useRowWay, ...rest }) {
  const { words } = useTalksContext();
  const box = useRef(null);
  const turn = () => onTurn(talk.id);
  const { film: played, sign, over, line, under, told = asItIs, isUp, theater } = useWay({ talk, isOpen: open, open: turn, box });
  const { film, ...place } = played;
  const { summary, questions = [] } = talk;
  const asked = questions.slice(0, summary ? 1 : 2);

  return (
    <>
      <OpeningRow
        className="talk-opening"
        style={{ '--face': talk.face }}
        title={talk.title}
        lang={langOf(talk.title)}
        href={href}
        turnLabel={`${words.card.details} ${words.card.detailsOf}`}
        picture={
          <Film film={film} {...place} soon={soon}>
            {sign}
          </Film>
        }
        tint={talk.tint}
        box={box}
        signs=".film__sign, .theater-sign"
        over={over}
        line={
          <>
            {metaOf(talk, words.list)}
            {line}
          </>
        }
        under={under}
        open={open}
        onTurn={turn}
        onFold={() => film.stop()}
        // In the theater it is that which is left
        isUp={isUp}
        {...rest}
      >
        {told(
          <>
            {summary && (
              <p className="opening-row__summary t-body-s" lang={langOf(summary)}>
                {summary}
              </p>
            )}
            {asked.map((question) => (
              <TalkQuestion key={question} question={question} />
            ))}
          </>,
        )}
        <TalkSubjects talk={talk} />
        <TalkOnward
          className="opening-row__onward"
          talk={talk}
          href={href}
          label={questions.length > asked.length ? say(words.card.openWithQuestions, { n: questions.length }) : words.card.open}
        />
      </OpeningRow>
      {theater}
    </>
  );
}
