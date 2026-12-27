import { useLayoutEffect, useRef } from 'react';
import { isPlainClick } from '#lib/links.js';
import { Still } from '../ListOrFound.jsx';
import { useLeave } from '../bar/useLeave.js';
import { byPlace } from './inPlaces.js';
import { linkWithin } from './linkWithin.js';
import { PlaceDoors } from './PlaceDoors.jsx';
import { useFoldsAsOneGoes } from './useFoldsAsOneGoes.js';
import { useMenuRoom } from './useMenuRoom.js';
import './search-menu.css';

/**
 * What the search's own glass grows into as "Every subject" is pressed: the five places, and what is in the one that is
 * open, for which the glass gets wider (PlaceDoors). The glass is the search's, and so is its shape (search-rise.css): here is
 * only what stands in it, as wide as that ever is: only its ends move over it. It comes by light, a line as the glass has come to it, and goes before the glass does.
 * It folds by a press beside it, Esc, a subject chosen, or as one scrolls on.
 * bar:    a ref to the search, which grows
 * every:  useEverySubject's, with isShown, it is open, or folding still, and chosen, what the list is of, as a word
 * carry(word, layer): a word that was chosen goes to where the head says it (FindDaybreak)
 * words, index, search, choose: the head's own (README.md)
 */
export function SearchMenu({ bar, every, carry, words, index, search, choose }) {
  const room = useRef(null);
  const { isOpen, place, show, close } = every;
  const hidden = useMenuRoom(room, isOpen);
  useLeave(bar, isOpen, () => close());
  useFoldsAsOneGoes(isOpen, close, hidden);
  useKeyboardAlong(bar, room, every);
  /* TODO(code, mid): a subject whose link also closes what it stands in is made here, in bar/PebbleSubjects.jsx (with the same long line that goes over places, topics and
     tags) and in SubjectSheet.jsx. Put pressed(subject, act) and placesWith(index, places, change) beside byPlace in inPlaces.js; each keeps only what it does at the press. */
  const closing = (subject) => {
    const link = linkWithin(subject, { q: search.q, choose });
    return {
      ...subject,
      link: {
        ...link,
        onClick: (e) => {
          if (!isPlainClick(e)) return;
          carry(e.currentTarget.firstElementChild, bar.current);
          link.onClick(e);
          close(e);
        },
      },
    };
  };
  const places = byPlace(index, words.places).map((one) => ({ ...one, topics: one.topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) })) }));
  return (
    <div className="search-menu" inert={!isOpen}>
      <div className="search-menu__room no-bar" data-scrolls ref={room}>
        {/* Folding, it stays as it was */}
        <Still on={!isOpen}>
          <div className="search-menu__places">
            <PlaceDoors places={places} open={place} show={show} label={words.search.subjects} all={words.subjects.all} />
          </div>
        </Still>
      </div>
    </div>
  );
}

/** The keyboard goes to the first place as it opens the menu; and as that folds, to what was chosen there, or back to
    what opened it. A pointer leaves the focus where it is. */
function useKeyboardAlong(bar, room, { isOpen, opener, byKey, chosen }) {
  const before = useRef(chosen);
  const latest = useRef(chosen);
  useLayoutEffect(() => {
    latest.current = chosen;
  });
  useLayoutEffect(() => {
    if (!isOpen) return;
    before.current = latest.current;
    const rows = room.current;
    if (byKey.current) rows.querySelector('button').focus({ preventScroll: true });
    return () => {
      if (!rows.contains(document.activeElement)) return;
      const isThere = (el) => el?.isConnected && !el.closest('[inert]') && el;
      requestAnimationFrame(() => {
        const said = latest.current !== before.current && bar.current.closest('[data-part="find"]').querySelector('[data-part="tags"] :is(a[data-lit], [data-lit] button)');
        (isThere(said) || isThere(opener.current) || bar.current.querySelector('.every-word')).focus({ preventScroll: true });
      });
    };
  }, [bar, room, isOpen, opener, byKey]);
}
