import { useEffect, useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { Chip } from '#components/Chip.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import { island } from '#lib/island.jsx';
import { dayOf, langOf, lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import { useFetched } from '#lib/useFetched.js';
import { Film } from './Film.jsx';
import { NextRows } from './next/NextRows.jsx';
import { ReadPanel } from './read/ReadPanel.jsx';
import { useReading } from './read/useReading.jsx';
import { SaveTalk } from './SaveTalk.jsx';
import { TalkTool } from './TalkTool.jsx';
import { TalksContext } from './TalksContext.js';
import { usePlaying } from './usePlaying.js';
import { useSetting } from './useSetting.js';
import { useShare } from './useShare.js';
import { useStayingFilm } from './useStayingFilm.js';
import { watchTheWayOver } from './wayOver.js';
import './talk-page.css';

// Only for someone who shares
const importPanel = () => import('./SharePanel.jsx');

/**
 * A talk's own page: its film, its title, what it is about and what is asked in it.
 * talk:  as lib/talks/load.js gives it, with its summary and questions
 * tags:  its subjects: [{ key, name }];  base: the address of the talks
 * Read:  the design of reading what is said, given all that read/README.md says
 * Next:  the design of what comes after it, given all that next/README.md says; forNext: what a study's needs besides
 * AtEnd: what lies on the film's still once it is over, given the same and `onAgain`; without one the still is as before
 * tools: { read, next }: a study's menu for each
 * said:  the languages what is said can be read in: [{ language, isRaw }];  lines: the words, as Astro built them
 * next:  what comes after it, [{ talk, kind, reason }]; none without the feature "next"
 * fullTalk: the longer talk it was cut from, or null
 * ask:   the form for a question, null without the feature "ask"
 */
export function TalkPage(props) {
  const { words } = props;
  const context = useMemo(() => ({ words, features: words.features }), [words]);
  return (
    <TalksContext.Provider value={context}>
      <Talk {...props} />
    </TalksContext.Provider>
  );
}

function Talk({ talk, tags, said, lines, next, fullTalk, ask, base, words, Read = ReadPanel, Next = NextRows, AtEnd, forNext, tools }) {
  // ?t=43: the moment a link leads to
  const hydrated = useHydrated();
  const address = hydrated ? window.location.search : '';
  const link = useMemo(() => new URLSearchParams(address), [address]);
  const at = parseInt(link.get('t'), 10);
  const isAt = at >= 0 && at < talk.seconds;
  // &q=: what was searched for, by someone who comes from there
  const q = link.get('q');
  const asked = useMemo(() => (isAt && q ? { q, at } : null), [isAt, q, at]);
  const { film, second, isPlaying, isWaiting, isOver, play, pause, subtitles, clock } = usePlaying(talk, isAt ? at : undefined);
  const { on } = film.film;
  // &play: from a press on that moment, which was the press to play. Once: not when the page is come back to
  useEffect(() => {
    const address = new URL(window.location);
    if (!isAt || !address.searchParams.has('play')) return;
    address.searchParams.delete('play');
    window.history.replaceState(window.history.state, '', address);
    play(at);
  }, [isAt, at, play]);
  const { features } = words;
  const { share, asked: sharing, end } = useShare(talk);
  const [SharePanel, fetchPanel] = useFetched(importPanel);
  useEffect(() => {
    if (sharing) fetchPanel();
  }, [sharing, fetchPanel]);
  const isRead = said.length > 0;
  const place = useRef(null);
  const screen = useRef(null);
  const sill = useRef(null);
  const about = useRef(null);
  const body = useRef(null);
  const staying = useStayingFilm({ place, screen, under: body }, { isOn: on, isPlaying, isWaiting });
  const reading = useReading({
    said,
    built: lines,
    film: { isOn: on, isPlaying, isWaiting, isOver, stays: staying.film === 'stays', second, play, pause, subtitles, clock },
    asked,
    share: features.line ? share : undefined,
  });
  const withHref = (one) => one && { ...one, href: `${base}/${one.talk.id}` };
  const given = { next: next.map(withHref), fullTalk: withHref(fullTalk), talk, tags, base, words, ...forNext };
  const isGiven = isOver && Boolean(AtEnd) && next.length > 0;
  useEffect(watchTheWayOver, []);
  const { isAlone, setAlone } = useSetting(Read);
  return (
    <article data-film={staying.film} data-film-low={staying.isLow || undefined} className={cx('talk-page container', isRead && Read.root)}>
      <div className="talk-page__top">
        <a className="talk-page__back t-meta" href={base} hidden={isAlone}>
          <ArrowIcon /> {words.talk.back}
        </a>
        {isRead && tools?.read && <span data-part="read" data-part-in="line">{tools.read}</span>}
      </div>
      <div className="talk-page__film" id="film" ref={place}>
        <div className="talk-page__screen" ref={screen}>
          <Film {...film} isOver={isGiven} soon>
            {isGiven && <AtEnd {...given} onAgain={() => play(0)} />}
            {!on && !isGiven && (
              <span className="talk-page__from t-meta">
                {film.from > 0 ? say(isAt ? words.talk.playFrom : words.talk.goOnFrom, { time: timeOf(film.from) }) : lengthInWords(talk.seconds, words.list)}
              </span>
            )}
          </Film>
        </div>
        <div className="talk-page__sill" ref={sill} />
      </div>
      <div className="talk-page__body" ref={body}>
        <div className="talk-page__about" ref={about} data-share-in hidden={isAlone}>
          <h1 className="talk-page__title t-title-s" data-yields lang={langOf(talk.title)}>{talk.title}</h1>
          {talk.subtitle && <p className="talk-page__subtitle" data-yields lang={langOf(talk.subtitle)}>{talk.subtitle}</p>}
          <div className="talk-page__meta t-meta">
            <p data-yields>
              {dayOf(talk.published)} · {words.card[talk.language]}
            </p>
            <div className="talk-page__tools">
              {features.save && <SaveTalk talk={talk} />}
              {features.share && (
                <TalkTool icon="share" aria-expanded={false} onPointerEnter={fetchPanel} onFocus={fetchPanel} onClick={(e) => share(e.currentTarget)}>
                  {words.sharing.share}
                </TalkTool>
              )}
            </div>
          </div>
          {talk.summary && <p className="talk-page__summary" data-yields lang={langOf(talk.summary)}>{talk.summary}</p>}
          <div className="talk-page__tags" data-yields>
            {tags.map(({ key, name }) => (
              <Chip key={key} href={`${base}/on/${key}`}>{name}</Chip>
            ))}
          </div>
        </div>
        {isRead && (
          <div className="talk-page__read" data-share-in data-yields="small" onPointerEnter={features.share ? fetchPanel : undefined}>
            <Read {...reading} talk={talk} page={{ film: screen, sill, about, isLow: staying.isLow, isAlone, setAlone }} />
          </div>
        )}
        {talk.questions && (
          <section className="talk-page__asked" aria-labelledby="asked" hidden={isAlone}>
            <h2 className="talk-page__name t-label" id="asked" data-yields>{words.talk.asked}</h2>
            <ul>
              {talk.questions.map((question) => (
                <li key={question} className="talk-page__question t-statement-s" data-yields lang={langOf(question)}>
                  <Ornament name="flame" className="talk-page__flame" />
                  {question}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {next.length > 0 && (
        <div className="talk-page__next" data-part="next" hidden={isAlone}>
          {tools?.next}
          <Next {...given} />
        </div>
      )}
      {ask && (
        <section className="talk-page__ask" hidden={isAlone}>
          <Ornament name="flame" />
          <h2 className="t-heading">{words.talk.question}</h2>
          <FormButton form={ask} label={words.talk.ask} />
        </section>
      )}
      {sharing && SharePanel && (
        <SharePanel key={sharing.line?.at ?? 'talk'} talk={talk} {...sharing} second={second} onEnd={end} />
      )}
    </article>
  );
}

export default island(TalkPage);
