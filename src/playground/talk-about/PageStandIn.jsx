import { useEffect, useMemo, useRef } from 'react';
import { AskedInTalk } from '#components/talks/AskedInTalk.jsx';
import { Film } from '#components/talks/Film.jsx';
import SharePanel from '#components/talks/SharePanel.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { piecesOf } from '#components/talks/read/piecesOf.js';
import { ReadSky } from '#components/talks/read/ReadSky.jsx';
import { SaidLines } from '#components/talks/read/SaidLines.jsx';
import { useReading } from '#components/talks/read/useReading.jsx';
import { useShare } from '#components/talks/useShare.js';
import { cx } from '#lib/cx.js';
import { lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import { useClock } from '../tools/shared/useClock.js';
import { pageWords, talks } from './talks.js';
import '#components/talks/talk-page.css';
import './page-stand-in.css';

const BASE = '/talks';
const { features } = pageWords;
const context = { words: pageWords, features };
/** What is pressed stands ready by then: its letters are there, and its code. */
const READY = 500;

/**
 * A talk's page down to "Asked in this talk", in the page's own layout (components/talks/talk-page.css), round a design of
 * what the talk is about; its film is a still and a clock.
 * About: the design, given what components/talks/about/README.md says; with About.holdsAsked it has the questions too
 * and the state: { of: the talk, by its name in talks.js; second, isPlaying, isOn: held; isOver, shares, reads }
 */
export function PageStandIn({ of = 'mask', ...given }) {
  return (
    <TalksContext.Provider value={context}>
      <Page key={of} {...talks[of]} {...given} />
    </TalksContext.Provider>
  );
}

/** As it plays, the stand-in has no sign on it, as when it is over; and nothing else lies there. */
const Nothing = () => null;

function Page({ talk, tags, said, About, second = 0, isPlaying = false, isOn = isPlaying, isOver = false, shares = false, reads = false }) {
  const { film, goTo } = useClock(talk.seconds);
  const root = useRef(null);
  const screen = useRef(null);
  const sill = useRef(null);
  const about = useRef(null);
  const { share, asked: sharing, end } = useShare(talk);

  useEffect(() => goTo(second, { isPlaying, isOn, isOver }), [goTo, second, isPlaying, isOn, isOver]);
  // Opened by what a reader presses, and with a pointer: by a key, it would be ringed
  useEffect(() => {
    if (!shares && !reads) return undefined;
    const press = (name) => root.current?.querySelector(name)?.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    const later = setTimeout(press, READY, shares ? '.talk-tools [aria-expanded]' : '.door-button');
    return () => {
      clearTimeout(later);
      press(shares ? '.share-panel.is-open .share-panel__close' : '.reading.is-open .reading__leave');
    };
  }, [shares, reads]);

  const begins = useMemo(() => said.map(({ language, isRaw, lines }) => ({ language, isRaw, begins: piecesOf(lines, talk.seconds)[0].text })), [said, talk]);
  const built = useMemo(() => said.map(({ language, lines }) => <SaidLines key={language} language={language} lines={lines} />), [said]);
  const reading = useReading({ said: begins, built, film, asked: null });
  const drawRead = (Door) => (
    <div className="talk-page__read" data-share-in>
      <ReadSky {...reading} Door={Door} talk={talk} page={{ film: screen, sill, about }} />
    </div>
  );
  return (
    <div className="page-stand-in" ref={root}>
      <article data-film="home" className={cx('talk-page page-stand-in__page', About.root)}>
        <div className="talk-page__top">
          <span className="talk-page__back" />
        </div>
        <div className="talk-page__film">
          <div className="talk-page__screen" ref={screen}>
            <Film talk={talk} film={{ on: false, isOver: film.isOn, play: film.play }} label={pageWords.talk.play} from={second} done={(100 * second) / talk.seconds} AtEnd={Nothing} soon>
              {!film.isOn && <span className="talk-page__from t-meta">{second > 0 ? say(pageWords.talk.goOnFrom, { time: timeOf(second) }) : lengthInWords(talk.seconds, pageWords.list)}</span>}
            </Film>
          </div>
          <div className="talk-page__sill" ref={sill} />
        </div>
        <div className="talk-page__body">
          <div className="talk-page__about" ref={about} data-share-in>
            <About talk={talk} tags={tags} base={BASE} words={pageWords} tools={{ talk, share }} film={film} read={said.length ? drawRead : undefined} />
          </div>
          {talk.questions && !About.holdsAsked && (
            <div className="talk-page__asked">
              <AskedInTalk questions={talk.questions} words={pageWords.talk} />
            </div>
          )}
        </div>
        {/* The first of what comes after it, by its name alone: how far it is */}
        <p className="page-stand-in__next t-label">{pageWords.talk.next}</p>
        {sharing && <SharePanel talk={talk} {...sharing} second={film.second} onEnd={end} />}
      </article>
      <span className="page-stand-in__bar" aria-hidden="true" />
    </div>
  );
}
