import { useEffect, useRef } from 'react';
import { PhoneWords } from '#components/talks/PhoneWords.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { BarContext, TalksContext, useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { island } from '#lib/island.jsx';
import { say } from '#lib/talks/tell.js';
import { useFetched } from '#lib/useFetched.js';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { BarPebble } from './bar/BarPebble.jsx';
import { CloseTo } from './CloseTo.jsx';
import { CardsDetails } from './CardsDetails.jsx';
import { FiltersSheet } from './find/FiltersSheet.jsx';
import { FindDaybreak } from './find/FindDaybreak.jsx';
import { SearchRise } from './find/SearchRise.jsx';
import { TagsBeads } from './find/TagsBeads.jsx';
import { GoOn } from './GoOn.jsx';
import { ListOrFound, useAnswered, useTurn } from './ListOrFound.jsx';
import { MoreRests } from './more/MoreRests.jsx';
import { useWay } from './more/useWay.js';
import { useFindsPlace } from './useFindsPlace.js';
import { useListTurn } from './useListTurn.js';
import { importFound, useTalksPage } from './useTalksPage.js';
import './talks-page.css';

// If it can't be fetched, the words say so (Lost)
const loadFound = () => importFound().catch(() => ({ default: Lost }));
function Lost({ onAnswer }) {
  useEffect(() => onAnswer?.({ failed: true }), [onAnswer]);
  return <p role="status">{useTalksContext().words.search.failed}</p>;
}

/**
 * The talks: a head that says what is on show and finds a talk (`Find`), the list under it, or
 * beside it (`Cards`), and at the foot every subject.
 * Find:  the head's design, given the list to stand where it likes. It may say of itself what it asks of
 *        the page around it (find/README.md)
 * Tags, Search, Filters: the parts of a head that is made of them (find/README.md, "Its parts")
 * Cards: how the talks stand in the list: { talks, lead, cell }, `lead` when the first is the newest of
 *        all and stands large, `cell` something of the head's own to stand among them (both are for
 *        TalkList). It may say of itself that it needs the summaries and questions
 *        (Cards.needsTexts), how many are enough at a time on a phone (Cards.phoneStep), and that the
 *        newest, large, says itself that it was left part way (Cards.saysGoOn): then it is given `goOn`,
 *        { from, done }, and the count's line doesn't show the same film again
 * More:  how one goes on through the list, given the talks to draw where it likes (more/README.md)
 * Bar:   what stays at hand once the head has gone by (find/README.md, "The bar that stays")
 * Finds: how what a search finds is shown (found/README.md)
 * What each of them draws says which it is (data-part), for the studies.
 * The rest is the content (talks.js).
 */
export function TalksPage({
  Find = FindDaybreak, Tags = TagsBeads, Search = SearchRise, Filters = FiltersSheet,
  Cards = CardsDetails, More = MoreRests, Bar = BarPebble, Finds, ...content
}) {
  const { context, head, list: chosen, found } = useTalksPage(content, { Find, Tags, Cards, More, Bar });
  const { words } = context;
  const { answer, answered } = useAnswered(found?.q);
  const [Found, fetchFound] = useFetched(loadFound);
  const isAsked = Boolean(found);
  useEffect(() => {
    if (isAsked) fetchFound();
  }, [isAsked, fetchFound]);
  const place = useRef(null);
  const cards = useRef(null);
  const { fromBar } = head.search;
  const keep = useRef(null);
  // A search that begins in the bar keeps the list, whatever the head does with its own
  const keeps = Find.keepsList || fromBar;
  const turn = useTurn({ on: Find.takesTurns || Boolean(Bar.searches), q: found?.q, isAnswered: Boolean(answer), place, onTurn: () => keep.current() });
  // What is found is in sight: at once, or in a head that keeps the list, from its first answer on
  const finds = keeps ? turn.finds : Boolean(found);
  const keepFilm = useFindsPlace({ finds, fromBar, view: chosen.view, asked: answer?.asked, place, films: cards });
  useEffect(() => {
    keep.current = keepFilm;
  });
  const listTurn = useListTurn({
    on: Boolean(Tags.stays),
    now: { list: chosen, subject: head.subject, topic: head.topics.find((t) => t.open), saved: head.saved },
    place,
    films: cards,
  });
  const { list, subject, topic, saved } = listTurn.shown;
  const { total, narrowed } = list;
  const way = useWay(list, cards);
  // The talk left part way stands over the list, unless it is the one right under it
  const isFirst = Boolean(Cards.saysGoOn && list.lead && head.goOn?.talk.id === list.talks[0]?.id);
  const goOn = isFirst ? null : head.goOn;
  const bar = {
    Bar,
    head: { ...head, search: { ...head.search, finds, isBars: fromBar && !Find.takesBarSearch } },
    // A list that turns by itself goes by itself to where it begins
    way: { times: way.times, link: way.link, comesBySelf: More.comesBySelf, again: Tags.stays ? () => {} : way.again, all: list.all, toFinds: () => place.current.querySelector('.list-or-found__found article a')?.focus({ preventScroll: true }) },
    chosen: {
      subject: Boolean(head.subject || head.among || head.saved?.on),
      everything: () => head.choose({ topic: null, tag: null }),
      ways: head.ways.filter((way) => way.value).map(({ key, said }) => ({ key, said, off: () => head.choose({ [key]: null }) })),
      clear: chosen.clear,
    },
    reading: finds || More.saysTime ? null : { within: cards, talks: list.talks },
  };
  // How many there are is the head's to say, if it asks; that there are none is said here
  const unsaid = Find.saysCount && total > 0;
  const tally = total === 1 ? words.list.one : total ? say(words.list.count, { n: total }) : words.list.none;
  // Where more stands on the line with it, a phone has room for how many alone
  const crowded = total > 1 && (narrowed || saved);
  // Where the head stays, this line says what is on show; a phone says how many, and the rest is read aloud
  const named = Tags.stays && subject && total > 0 && say(total === 1 ? words.list.oneOn : words.list.countOn, { n: total, subject: subject.name });
  // …and is the way back to everything: a press on the lit subject does the same, but nothing says so to a finger.
  // The keyboard goes on to what the line says then, for the word itself is gone
  const said = useRef(null);
  const showAll = (e) => {
    chosen.clear();
    if (!e.detail) said.current.focus({ preventScroll: true });
  };

  // The list, with something of the head's own at the end of its first line, or among the talks; or what
  // is found
  const results = found && (
    <div className="talks__found" data-part="found">
      {Found && <Found {...found} Finds={Finds} ask={content.ask} onAnswer={Find.keepsList || Bar.searches ? answered : undefined} bare={Find.saysSubjects && !fromBar} />}
    </div>
  );
  const listed = (end, { cell } = {}) => (
    <>
      <div className={unsaid ? 'visually-hidden' : 'talks__count t-body-s'}>
        {!unsaid && goOn && <GoOn {...goOn} />}
        <span role="status" ref={said} tabIndex={-1} className={cx('talks__tally', goOn && 'visually-hidden')}>
          {named ? (
            <>
              <span aria-hidden="true"><PhoneWords short={total === 1 ? words.list.one : say(words.more.talks, { n: total })}>{named}</PhoneWords></span>
              <span className="visually-hidden">{named}</span>
            </>
          ) : crowded ? <PhoneWords short={say(words.more.talks, { n: total })}>{tally}</PhoneWords> : tally}
        </span>
        {!unsaid && (
          <span className="talks__end">
          {/* TODO(motion, high): fault: on /talks a press on a subject's bead: "Language, length" jumps to the left in one frame (137px at 1130px), as "Show everything" takes its place at the
              line's end; back again as everything is shown. It is the only thing there that doesn't go by light. Put `talks__clear` before `{end}`, so that what stays keeps its place and
              what comes, comes beside it; or let it glide there (--dur-draw, --ease-calm). Check both ways, and at 556px, where the shorter words stand. */}
            {end}
            {narrowed && (
              <button type="button" className="talks__clear" onClick={showAll}>
                <PhoneWords short={words.subjects.everything}>{words.list.everything}</PhoneWords>
              </button>
            )}
          </span>
        )}
      </div>
      <div className="talks__list" data-part="card" ref={cards} aria-busy={list.waiting || undefined}>
        {cell && !total ? (
          <TalkList cell={cell} />
        ) : (
          <More
            {...way}
            words={words}
            draw={(talks) => {
              const begins = talks[0] === list.talks[0];
              return <Cards talks={talks} lead={list.lead && begins} cell={begins && cell} goOn={isFirst && begins ? { from: head.goOn.from, done: head.goOn.done } : undefined} />;
            }}
          />
        )}
      </div>
      {subject?.isTag && topic && !list.showMore && <CloseTo subject={subject} topic={topic} />}
    </>
  );
  const drawn = (...own) => {
    if (!Find.keepsList && !Bar.searches) return results ?? listed(...own);
    return (
      <ListOrFound
        list={listed(...own)}
        found={!keeps || found?.q.trim() ? results : null}
        finds={finds}
        fromBar={fromBar}
        turns={keeps && turn.answered !== turn.finds}
        listTurns={listTurn.turns}
        place={place}
      />
    );
  };

  // The head knows nothing of a search in the bar until what is found stands there: it is out of sight, and rests. Then
  // it has the words in its own field, if it says so
  const rests = fromBar && !(finds && Find.takesBarSearch);
  const ofHead = { ...head.search, ...(rests ? { q: null, finds: false, answered: false, answer: null } : { finds, answer, answered: turn.answered }) };

  return (
    <TalksContext.Provider value={context}>
      <BarContext.Provider value={bar}>
        <div className="talks" data-wide={Find.wide || undefined} data-stays={Tags.stays || undefined}>
          <Find {...head} search={ofHead} parts={{ Tags, Search, Filters }} list={drawn}>
            {drawn()}
          </Find>
          {!narrowed && !finds && (
            <Section id="every-subject" surface="sand" column={false} className="talks__every">
              <h2 className="t-title" id={headingId('every-subject')}>{words.subjects.every}</h2>
              <SubjectList topics={head.topics} tagNames={!Find.tagLinks} tagLinks={Find.tagLinks} className="talks__subjects" />
            </Section>
          )}
        </div>
      </BarContext.Provider>
    </TalksContext.Provider>
  );
}

export default island(TalksPage);
