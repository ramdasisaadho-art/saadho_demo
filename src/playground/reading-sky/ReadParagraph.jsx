import { Fragment, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { GivesWay } from './GivesWay.jsx';
import { doored } from '#components/talks/read/Doored.jsx';
import { Room } from '#components/talks/read/sheet/Room.jsx';
import { Sentence, sentenceOf, ShareSentence } from '#components/talks/read/sheet/Sentence.jsx';
import { useParagraphs } from './useParagraphs.js';
import { useTurning, useTurns } from './useTurns.js';
import './read-paragraph.css';

/**
 * The paragraph he is in, whole and still, as on a page: the light goes from sentence to sentence in it, and as he comes to its
 * end the next one stands there. By hand one turns to others.
 */
function ParagraphSheet(given) {
  const turning = useTurning(given);
  const { open, room } = turning;
  const { reading, led } = open;
  const { pieces, now } = reading;
  const { language } = given.text;
  const measure = useRef(null);
  const firsts = useParagraphs(measure, pieces);
  const { at, isAway, back } = useTurns(turning, firsts);
  const [from, to] = firsts ? [firsts[at], firsts[at + 1] ?? pieces.length] : [0, 0];
  return (
    <Room name="paragraph" open={open} isAway={isAway && led === null} onBack={back} room={room}>
      <div className="read-paragraph read-paragraph--measure t-highlight" ref={measure} lang={language} aria-hidden="true">
        <p />
        <span>A few letters: अब कहो</span>
      </div>
      {firsts && (
        <GivesWay name={`${language} ${from} ${to}`} className={cx('read-paragraph t-highlight', (isAway || led !== null) && 'is-full')} lang={language}>
          <p>
            {pieces.slice(from, to).map((_, i) => (
              <Fragment key={i}>
                <Sentence as="span" {...sentenceOf(reading, from + i)} share={undefined} />{' '}
              </Fragment>
            ))}
            {/* Between the sentences there is no room for it: at the paragraph's end, for the one that is lit */}
            {now >= from && now < to && <ShareSentence share={given.share} words={given.words} piece={pieces[now]} />}
          </p>
        </GivesWay>
      )}
    </Room>
  );
}

export const ReadParagraph = doored(ParagraphSheet);
