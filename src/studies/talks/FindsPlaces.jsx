import { useRef } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { ONE_COLUMN } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say } from '#lib/talks/tell.js';
import { useListGrown } from '#sections/parts/list/more/useListGrown.js';
import { FoundCard } from './FoundCard.jsx';
import './finds-places.css';

/** The groups in their order, how the talks stand in each, and how many "Show more talks" adds to it. */
const GROUPS = {
  title: { form: 'film', more: 6 },
  subject: { form: 'small', more: 8 },
  question: { form: 'melt', leads: true, more: 6 },
  said: { form: 'melt', leads: true, more: 8 },
  description: { form: 'melt', more: 6 },
};
const FEW = {
  narrow: { title: 4, subject: 4, question: 3, said: 4, description: 2 },
  wide: { title: 3, subject: 4, question: 4, said: 6, description: 2 },
};

/**
 * What is found, by where it was found: in the title, on the subject, asked, spoken of, told in the summary. Each
 * talk stands once, where it is found best, and each group has a form of its own: whole films, small ones, the
 * question or his words large with the film melting out of the paper beside them.
 * Its props: src/sections/Talks/found/README.md
 */
export function FindsPlaces({ answer, within: inside, talk, most, showMore }) {
  const { words, subject } = useTalksContext();
  const { groups } = words.found;
  const about = answer.subjects[0] && subject(answer.subjects[0].key);
  return Object.entries(GROUPS).map(([kind, { more, ...how }]) => {
    const list = answer.list.filter(({ places }) => places[0].kind === kind);
    if (!list.length) return null;
    // Some of the subject's talks stand in another group: all of them are its own page
    const all = kind === 'subject' && { ...about.link, label: say(groups.every, { subject: about.name, n: about.count }) };
    return (
      <PlaceGroup
        key={kind}
        {...how}
        name={say(groups[kind], { subject: about?.name })}
        count={all && !inside ? about.count : answer.led[kind]}
        list={list}
        talk={talk}
        note={kind === 'said' && words.search.saidNote}
        all={all}
        onMore={list.length < answer.led[kind] ? () => showMore({ ...most, [kind]: list.length + more }) : null}
      />
    );
  });
}
FindsPlaces.few = (wide) => FEW[wide ? 'wide' : 'narrow'];
FindsPlaces.byKind = true;
FindsPlaces.saysSubjects = true;

function PlaceGroup({ form, leads, name, count, list, talk, note, all, onMore }) {
  const { words } = useTalksContext();
  const isPhone = useMediaQuery(ONE_COLUMN);
  const within = useRef(null);
  const { older } = useListGrown(within, list.length);
  const shown = form === 'small' ? form : isPhone ? 'row' : form === 'film' && list.length === 1 ? 'large' : form;
  return (
    <section className={cx('finds-place', `finds-place--${form}`, 'arrive')}>
      <h2 className="finds-place__name t-heading">
        {name}
        <span className="finds-place__count t-meta">{count}</span>
      </h2>
      <TalkList className="finds-place__list" ref={within}>
        {list.map((hit) => (
          <FoundCard key={hit.id} hit={hit} talk={talk(hit.id)} form={shown} leads={leads && !isPhone} />
        ))}
      </TalkList>
      {note && <p className="found__note t-meta">{note}</p>}
      {all && <MoreLink className="found__all" {...all} />}
      {!all && onMore && (
        <MoreLink
          className="found__all"
          label={words.list.more}
          onClick={() => {
            older();
            onMore();
          }}
        />
      )}
    </section>
  );
}
