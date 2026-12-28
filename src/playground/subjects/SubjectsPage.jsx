import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Logo } from '#components/Logo.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { ONE_COLUMN } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say } from '#lib/talks/tell.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { Ways } from '#sections/parts/list/find/Ways.jsx';
import { useTexts } from '#sections/Talks/useTalksData.js';
import { WrittenTitle } from '#studies/talks/WrittenTitle.jsx';
import { PebbleHome } from './PebbleHome.jsx';
import { useRest } from './useRest.js';
import { useStep } from './useStep.js';
import { useSubjects, words } from '../tools/shared/useSubjects.js';
import { Valley } from './Valley.jsx';
import './subjects-page.css';

const FIRST = 7;
const NOTHING = { items: [] };
const ALL_WAYS = { language: null, length: null };

/**
 * As much of the talks page as a way to choose a subject needs to be judged by, with the real talks, in the three
 * homes it is to have: the row of words over the films, on the paper (the head `line-title`); the row of beads under
 * the search, on the painted valley (daybreak with `beads`); and the paper that the pebble in the header grows into,
 * which has the way in and the way back itself, so there it is always open. The search only stands there.
 * Way:   the design. It is given words, data (useSubjects), rest (useRest), open, show(what), chosen, choose(key), every, beads.
 *        Way.steps says what is open in each state shown here; Way.Films may stand in the films' place while it is open
 * step:  'rest', or one of Way.steps;  picked: the subject that is chosen
 * on:    'paper', 'painting', or 'sand' for the pebble's paper
 */
export function SubjectsPage({ Way, step = 'rest', picked = null, on }) {
  const beads = on === 'painting';
  const pebble = on === 'sand';
  const [chosen, setChosen] = useState(picked);
  const [narrow, setNarrow] = useState(ALL_WAYS);
  const data = useSubjects(chosen, narrow);
  const openIn = () => Way.steps[step]?.(data, picked) ?? null;
  const [open, show] = useState(openIn);
  // Another state is asked for by the playground
  const [asked, setAsked] = useState(`${step}${picked}`);
  if (asked !== `${step}${picked}`) {
    setAsked(`${step}${picked}`);
    setChosen(picked);
    show(openIn());
  }
  const [isNarrowing, setNarrowing] = useState(false);

  const head = useRef(null);
  const below = useRef(null);
  useStep(below);
  useSinks(head, beads);

  const choose = useCallback((key) => {
    setChosen(key === 'all' ? null : key);
    show(null);
  }, []);
  const rest = useRest(data, chosen, beads);
  const texts = useTexts(NOTHING, data.talks.slice(0, FIRST));
  const listed = data.talks.slice(0, FIRST).map((talk) => texts.get(talk.id) ?? talk);
  const context = useMemo(() => ({ words, features: words.features, subject: data.one, wide: true }), [data.one]);
  const wide = !useMediaQuery(ONE_COLUMN);
  const isSet = data.ways.some(({ value }) => value);

  const language = (
    <button type="button" className={cx('subjects-page__tool', isSet && 'is-set')} aria-expanded={isNarrowing} onClick={() => setNarrowing(!isNarrowing)}>
      {isSet ? data.ways.filter(({ value }) => value).map(({ value }) => words.sentence[value]).join(', ') : `${words.heads.language[0].toUpperCase()}${words.heads.language.slice(1)}, ${words.heads.length}`}
      <PenIcon name={isNarrowing ? 'close' : 'down'} />
    </button>
  );
  const ways = isNarrowing && (
    <div className="subjects-page__ways arrive">
      <Ways plain ways={data.ways} choose={(change) => setNarrow({ ...narrow, ...change })} />
    </div>
  );
  // On the pebble's paper it stays as it was while the paper folds
  const [kept, keep] = useState(open);
  if (open !== null && open !== kept) keep(open);
  const inside = pebble ? (kept ?? Way.steps.opened(data, chosen)) : open;
  const chooser = <Way {...{ words, data, rest, show, chosen, choose, beads }} open={inside} every={rest.every} />;
  const Films = !pebble && open !== null && Way.Films;
  const films = (
    <div className={cx('subjects-page__films', Films && 'is-given')} key={Films ? 'given' : (chosen ?? 'all')}>
      {Films ? <Films {...{ data, open, show, chosen, choose }} /> : <CardsDetails items={listed} lead={wide && !chosen} />}
    </div>
  );

  return (
    <TalksContext.Provider value={context}>
      <div className={cx('subjects-page', beads ? 'subjects-page--valley' : pebble ? 'subjects-page--pebble' : 'subjects-page--paper')} style={beads ? { '--night': words.daybreak.night } : undefined}>
        {beads && <Valley />}
        <div className="subjects-page__head container" ref={head}>
          <Logo className="subjects-page__logo" />
          {beads ? (
            <>
              <h1 className="t-display">{words.heads.title}</h1>
              <p className="subjects-page__field t-body"><PenIcon name="search" />{words.search.placeholder}</p>
            </>
          ) : pebble ? null : (
            <div className="subjects-page__top">
              <WrittenTitle className="t-title subjects-page__title" title={words.heads.title} of={words.sentence.on} name={chosen ? data.one(chosen).name : null} />
              <div className="subjects-page__tools t-body-s">
                {language}
                <PenIcon name="search" className="subjects-page__search" />
              </div>
              {ways}
            </div>
          )}
          {!pebble && <div className="subjects-page__chooser">{chooser}</div>}
        </div>
        {pebble && (
          <PebbleHome name={chosen && data.one(chosen).name} isOpen={open !== null} toggle={() => show(open === null ? Way.steps.opened(data, chosen) : null)} foot={<>{language}{ways}</>}>
            {chooser}
            {Way.Films && <Way.Films {...{ data, open: inside, show, chosen, choose }} />}
          </PebbleHome>
        )}
        <div className="subjects-page__below container" ref={below}>
          {beads && (
            <div className="subjects-page__count t-body-s">
              <span>{say(words.list.count, { n: data.talks.length })}</span>
              {language}
              {ways}
            </div>
          )}
          {films}
        </div>
      </div>
    </TalksContext.Provider>
  );
}

/** On the valley the sun goes down as far as what opens needs room, so its words stand in the night. */
function useSinks(head, on) {
  const least = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    const el = head.current;
    const watch = new ResizeObserver(() => {
      if (least.current?.width !== window.innerWidth) least.current = { width: window.innerWidth, height: Infinity };
      least.current.height = Math.min(least.current.height, el.offsetHeight);
      el.parentElement.style.setProperty('--sun', `${least.current.height + 52}px`);
      el.parentElement.style.setProperty('--sinks', `${el.offsetHeight - least.current.height}px`);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [head, on]);
}
