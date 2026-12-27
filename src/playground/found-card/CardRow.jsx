import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { lengthInWords } from '#lib/talks/tell.js';
import { FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { makeRoomFor } from '#sections/Talks/found/makeRoomFor.js';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { FoundLine } from '#sections/Talks/found/FoundLine.jsx';
import { FoundParts, partsOf } from '#sections/Talks/found/FoundParts.jsx';
import { bestOf } from '#sections/Talks/found/told.js';
import { useOneInRow } from './useOneInRow.js';
import './card-row.css';

/**
 * Under the title stand the words that were found. Opened, the grid parts under the card's whole row, and a sheet of
 * paper as wide as the page lies there, its corner pointing to the card: on one half what was found in what is written,
 * on the other each moment it is said at. No card moves or changes, the ones under it make room. The film plays where it
 * stands, over the words. In a row one card is open at a time.
 */
export function CardRow(props) {
  const { talk } = props;
  const { words } = useTalksContext();
  const { finds, film, isOpen, isHere, id, card, title, sign, told, turn } = useFoundTalk({ ...props, change: partUnder });
  useOneInRow(card.ref, isOpen, turn);
  const goTo = (at) => {
    told.goTo(at);
    card.ref.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };
  // The sheet stands beside the card, not in it: the keyboard goes back to what opened it from here
  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    sign.ref.current.focus({ preventScroll: true });
    card.onKeyDown(e);
  };
  const parts = partsOf({ ...told, goTo });
  const said = parts.filter(({ kind }) => kind === 'said');
  const written = parts.filter(({ kind }) => kind !== 'said');
  const [one, other] = !said.length ? [parts.slice(0, 1), parts.slice(1)] : parts[0] === said[0] ? [said, written] : [written, said];
  return (
    <>
      <article className={cx('card-row', 'arrive', isOpen && 'is-open')} {...card}>
        <Film {...film}>{!film.film.on && <span className="card-row__length t-meta">{lengthInWords(talk.seconds, words.list)}</span>}</Film>
        <FoundTitle {...title} role="t-highlight" />
        <FoundLine tells={bestOf(finds)} id={`${id}why`} className="card-row__line">
          <MoreSign {...sign} more={0} className="card-row__sign" />
        </FoundLine>
      </article>
      {isHere && (
        <div className={cx('card-row__sheet', isOpen && 'is-open')} id={id} inert={!isOpen} onKeyDown={onKeyDown}>
          <div className={cx('card-row__paper', !other.length && 'card-row__paper--one')}>
            {other.length > 0 && <FoundParts parts={one} />}
            <FoundParts parts={other.length ? other : one}>
              <TalkOnward talk={talk} label={words.card.open} second />
            </FoundParts>
          </div>
        </div>
      )}
    </>
  );
}

/** The sheet lies under the card's row, and points to the card. While it folds it is out of the grid, in the same place. */
function partUnder(card, apply) {
  const sheet = card.nextElementSibling;
  const gap = parseFloat(getComputedStyle(card.parentElement).rowGap);
  sheet.style.setProperty('--at', `${card.offsetTop + card.offsetHeight + gap}px`);
  sheet.style.setProperty('--points-to', `${card.offsetLeft + card.offsetWidth / 2}px`);
  makeRoomFor(card, apply);
}
