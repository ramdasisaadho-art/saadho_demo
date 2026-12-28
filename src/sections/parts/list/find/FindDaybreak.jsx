import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NAV_COMPACT } from '#lib/breakpoints.js';
import { useBarContext, useListContext } from '#components/ListContext.js';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { useEscape, useHydrated, useMediaQuery } from '#lib/hooks.js';
import { carryWord } from './carryWord.js';
import { FiltersLine } from './FiltersLine.jsx';
import { FiltersSheet } from './FiltersSheet.jsx';
import { StayingBar } from './StayingBar.jsx';
import { SubjectWords } from './SubjectWords.jsx';
import { TopBar } from './TopBar.jsx';
import { useEverySubject } from './useEverySubject.js';
import { useFocusAlong } from './useFocusAlong.js';
import { useGoesUp } from './useGoesUp.js';
import { usePlaces } from './usePlaces.js';
import { useSeek } from './useSeek.js';
import { useUntilFolded } from './useUntilFolded.js';
import '#sections/parts/list-head.css';
import '../look.css';
import './find-daybreak.css';

/**
 * The head of a list as one sky from night to morning: the title and the search in the night, the
 * ways to subjects in the mist, which becomes the page. Choosing one is going in: the night comes
 * down, its name stands in it and the subjects near it in the mist. The head never gets shorter than it
 * was, so no film comes under the finger that pressed. Searching, all of it stays until there is an answer;
 * then the ways to subjects and the films go by light, the sky clears, and what is found comes.
 * With Tags that say themselves what is chosen (Tags.stays) nobody goes in: the head stays as it is.
 * With a Search whose own glass grows into every subject (Search.opens) that is no sheet either: it lies over the head and the
 * films, and nothing else moves.
 * Two parts of it are designs of their own: Tags, Search (`parts`). What they are given, and what
 * the head promises them: README.md, "Its parts".
 * The rest it is given: README.md.
 */
export function FindDaybreak({ list, parts, ...given }) {
  const { Tags, Search } = parts;
  const { words, subject, saved, search, count } = given;
  const { places, here, name, inside, back } = usePlaces(given);
  const hydrated = useHydrated();
  const head = useRef(null);
  const field = useRef(null);
  const filters = useRef(null);
  const dock = useRef(null);
  const [pressed, hold] = useState(false);
  const finding = search.q !== null;
  const { answered, finds } = search;
  // However a search ends, by Back too, what the press began ends with it
  const [found, setFound] = useState(finding);
  if (found !== finding) {
    setFound(finding);
    if (!finding) hold(false);
  }
  // What comes back comes by light; what the page opens with is there
  const [turned, setTurned] = useState(false);
  if (finds && !turned) setTurned(true);
  const compact = useMediaQuery(NAV_COMPACT);
  const seek = useSeek({ ...search, open: () => search.open({ atTop: true }) }, field);
  const { stays } = Tags;
  const within = !stays && !finding && Boolean(here);
  // …and as a subject is chosen: coming back, the field is as it was at rest
  if (within && pressed) hold(false);
  const held = pressed && !finding && !within;
  // What gives way to it, until what was found has gone again; while that stands there, there is no list
  const over = held || finding || finds ? Search.over : undefined;
  const listGives = Boolean(over?.includes('list')) && !finds;
  const room = useLeaving(within ? { name, inside, back, counts: Boolean(subject) } : null);
  useFocusAlong(head, within ? `${here.name}|${subject?.key ?? ''}` : '');
  useNightfall(head, within && name, finds);

  const every = useEverySubject(Search.opens, here?.name);
  const isChoosing = useUntilFolded(dock, Boolean(every?.isOpen));
  const openSheet = (e) => filters.current?.open({ button: e.currentTarget, touch: e.nativeEvent.pointerType === 'touch' });
  // The field and every subject are two uses of one glass: the one gives it to the other
  const use = (is) => {
    if (is) every?.close();
    hold(is);
  };
  const openEvery = (e) => {
    hold(false);
    if (finding && !search.q.trim()) search.close();
    every.toggle(e);
  };
  const one = saved?.on ? saved : (subject ?? here);
  // …nor is the field in use any longer where the head stays
  const [chosen, setChosen] = useState(one?.name);
  if (chosen !== one?.name) {
    setChosen(one?.name);
    if (stays && !finding) hold(false);
    every?.close();
  }
  // What is chosen is said once: by the tags, as long as they are in sight, else by the field
  const tagsSay = stays && !Search.over?.includes('tags');
  const at = {
    ...given,
    // Emptied, the field ends the search where no press began it
    search: {
      ...search,
      type: (q) => {
        every?.close();
        return q || compact || pressed ? search.type(q) : search.close();
      },
    },
    places,
    one,
    openAll: every ? openEvery : openSheet,
    every: every && { ...every, isShown: isChoosing, chosen: one?.name },
    carry: (word, layer) => Tags.lit && carryWord(word, () => head.current.querySelector(`[data-part="tags"] :is(${Tags.lit})`), layer),
    field,
    finding,
    held,
    hold: use,
    seek,
    // A press on the field takes a phone's page; elsewhere nothing changes until a letter is typed
    begin: () => compact && !finding && seek(),
    close: () => {
      hold(false);
      if (finding) search.close();
    },
  };
  // The keyboard has left the field, with Enter or for a talk that was found. That goes, and the keyboard is back where it began
  useEscape(finding && !every?.isOpen, () => {
    const on = document.activeElement;
    if (!search.fromBar && root.current.contains(on) && !head.current.contains(on)) field.current?.focus({ preventScroll: true });
    at.close();
  });
  const forSearch = tagsSay && one ? { one: null, hint: count === 1 ? words.search.withinOne : count ? say(words.search.withinThese, { n: count }) : undefined } : null;
  const { Bar, reading, way } = useBarContext();
  const { picture, look } = useListContext();
  // Every subject opens in the search's glass and in a bar that has its own: then nothing opens the sheet, and it isn't drawn
  const opensSheet = !every || !Bar.takes;
  const root = useRef(null);
  const fits = useRef(null);
  // Gone in, the head has another top, without a field
  const isField = Boolean(Bar.takes && Search.goesUp && !within);
  const up = useGoesUp({ root, dock, fits, is: Boolean(Bar.takes), goesUp: isField, asked: `${reading?.items[0]?.id}|${way.times.length}|${count}|${Boolean(over)}|${finds}` });
  // The bar waits for a glass that is open still, or folding
  const gone = { ...up, field: up.field && !isChoosing };
  const Inside = Tags.Inside ?? SubjectWords;

  return (
    <div
      className={cx('list-head find-daybreak', look, within && 'is-within', tagsSay && 'keeps-tags', held && 'is-held', finding && 'is-finding', answered && 'is-answered', finds && 'is-found', search.fromBar && 'is-from-bar', answered !== finds && 'is-turning', isField && 'goes-up', gone.field && 'is-up', isChoosing && 'is-choosing', Tags.root, Search.root)}
      data-over={over}
      data-thrown={gone.thrown || undefined}
      ref={root}
      data-found={cx('plain', Search.onNight && 'night')}
      data-nav={Search.onNight && finds ? 'dark' : undefined}
      style={{ '--night': picture.night, '--valley': `url(${picture.src})` }}
    >
      <div className="find-daybreak__head page-entry" data-part="find" ref={head}>
        <div className="find-daybreak__sky">
          <div className="find-daybreak__dawn" style={{ '--tint': picture.tint }}>
            <Picture {...picture} />
          </div>
          <div className="find-daybreak__night" data-nav="dark" />
        </div>

        <div className="find-daybreak__whole" inert={within}>
          <div className="list-head__top find-daybreak__top container">
            <Title is={!within} said={stays && subject ? say(words.titleOn, { subject: subject.name }) : null} className="list-head__title find-daybreak__title">
              {saved?.on && !stays ? saved.name : words.heads.title}
            </Title>
          </div>
          <span className="find-daybreak__mark" />
          <div className="find-daybreak__dock container" ref={dock}>
            <div className="find-daybreak__search" data-part="search">
              <Search {...at} {...forSearch} />
            </div>
          </div>
          {(!finds || tagsSay) && (
            <div className={cx('find-daybreak__tags', 'container', turned && 'find-daybreak__tags--back')} data-part="tags" data-mist inert={(answered && !tagsSay) || over?.includes('tags')}>
              <Tags {...at} everySaid={Search.saysEvery} />
              {/* Its words go with the answer, also where the tags stay */}
              {Search.More && <Search.More {...at} finding={finding && !answered} held={held && !answered} said={Tags.says ?? 0} />}
            </div>
          )}
        </div>

        {room && (
          <div className="find-daybreak__room" inert={!within}>
            <div className="list-head__top find-daybreak__top container">
              <TopBar words={words} onNear={search.wake} onSearch={seek} to={room.back.to} back={room.back.link} />
              <Title is className="list-head__title find-daybreak__title arrive" key={room.name}>{room.name}</Title>
            </div>
            <div className="find-daybreak__inside container" data-mist>
              <Inside key={room.name} subjects={room.inside} counts={room.counts} backTo={room.back.link} className="arrive" />
            </div>
          </div>
        )}

        {/* Without script no place can be opened: each stands with its subjects under it */}
        {!hydrated && !within && (
          <div className="find-daybreak__spelled container">
            {places.map((place) => (
              <section key={place.name}>
                <h2 className="t-statement-m">{place.name}</h2>
                <SubjectWords subjects={place.topics} />
              </section>
            ))}
          </div>
        )}
      </div>
      <div className="find-daybreak__list container" inert={listGives}>
        {opensSheet && <FiltersSheet {...at} controllerRef={filters} />}
        {list(
          <FiltersLine {...at} everySaid={!within && (Search.saysEvery || Tags.saysEvery === 'always') ? 'always' : Tags.saysEvery && 'phone'} />,
        )}
      </div>
      <StayingBar
        head={head}
        now={one?.name ?? words.heads.all}
        change={words.sentence.change}
        search={words.search.open}
        onChange={openSheet}
        onNear={search.wake}
        onSearch={seek}
        takes={Boolean(Bar.takes) && { ...gone, subject: gone.subject || !isField || !tagsSay, isField, fits }}
      />
    </div>
  );
}

FindDaybreak.keepsList = true;
FindDaybreak.takesTurns = true;
FindDaybreak.takesBarSearch = true;

/** The head's picture. One whose things stand at its two ends (`ends` in assets/images.yaml) lies there twice, each end at its side of the
    window, and the one melts into the other between them */
function Picture({ src, srcSet, sizes, alt = '', ends }) {
  const image = { src, srcSet, sizes, decoding: 'async' };
  if (!ends) return <img className="find-daybreak__picture" {...image} alt={alt} fetchPriority="high" />;
  return (
    <div className="find-daybreak__picture find-daybreak__picture--ends">
      <img {...image} alt={alt} fetchPriority="high" />
      <img {...image} alt="" />
    </div>
  );
}

/** The page's h1 is the name of what is on show (that of a place one has left is hidden with it). A
    long one is set smaller. said: what is read aloud in its place.
    Its name arrives by itself as the page opens: the title around it gives way to a search */
function Title({ is, said, className, children }) {
  const Tag = is ? 'h1' : 'h2';
  return <Tag className={cx(className, children.length > 16 ? 't-title' : 't-display')} tabIndex={-1}>
    <span className="list-head__name" aria-hidden={said ? true : undefined}>{children}</span>
    {said && <span className="visually-hidden">{said}</span>}
  </Tag>;
}

/** What is there, and once it is gone, what was: so it can fade as it leaves. */
function useLeaving(now) {
  const last = useRef(now);
  useEffect(() => {
    if (now) last.current = now;
  });
  return now ?? last.current;
}

/**
 * As something is chosen the sky follows the words in its mist, so the sun stands as far above the subjects
 * as it stood above the tags: lower where they begin lower, higher where they are more lines and begin higher.
 * Written on the head as `--down`.
 * inside: what is open, or false at the whole;  finds: what is found stands there, and no tags
 */
function useNightfall(head, inside, finds) {
  useLayoutEffect(() => {
    const [tags, subjects] = head.current.querySelectorAll('[data-mist]');
    head.current.style.removeProperty('--down');
    if (!inside || !subjects) return;
    // Where it stands at rest: a search may have lifted it
    const top = (el) => el.firstElementChild.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).translate.split(' ')[1]) || 0);
    const follow = () => head.current.style.setProperty('--down', `${Math.round(top(subjects) - top(tags))}px`);
    const watch = new ResizeObserver(follow);
    follow();
    [head.current, subjects].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [head, inside, finds]);
}
