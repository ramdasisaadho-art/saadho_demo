import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { isByKeys } from '#lib/links.js';
import { cx } from '#lib/cx.js';
import { useTalksContext } from '../TalksContext.js';
import { Passing } from './Passing.jsx';
import './read-door.css';

/**
 * The way into reading what is said: a small window on what opens from it, the sentence being said in the sky over the
 * valley, under the flame. It goes along with the film. All of it is pressed.
 * said:       the sentence, { name: what tells it from the others, text };  lang: its language
 * film:       as a design of `read` is given it: while it runs the flame is awake
 * sentences:  all of them (useSentences.js), for a door that shows more than the one
 * isGone:     what it opens lies over the page
 * onNear():   someone may be about to press it;  onPress(byKeys)
 * ref:        its button, for the keyboard to come back to
 */
export function ReadDoor({ ref, words, said, lang, film, isGone, onNear, onPress }) {
  const { door } = useTalksContext().words.skies.valley;
  return (
    <div className={cx('read-door', film.isPlaying && 'is-playing', isGone && 'is-gone')} onPointerEnter={onNear}>
      <img className="read-door__valley" src={door.src} width={door.width} height={door.height} alt="" loading="lazy" decoding="async" />
      <Ornament name="flame" className="read-door__flame" />
      <Passing name={said.name} className="read-door__said t-highlight" lang={lang}>
        {goesOn(said.text)}
      </Passing>
      <button type="button" className="read-door__button t-body-s" ref={ref} aria-haspopup="dialog" onFocus={onNear} onClick={(e) => onPress(isByKeys(e))}>
        <span className="read-door__words">
          {words.title} <ArrowIcon />
        </span>
      </button>
    </div>
  );
}

/** A piece of a longer sentence says that it goes on. */
export const goesOn = (text) => (/[.?!।॥…]["”’)\]]*$/.test(text) ? text : `${text.replace(/[\s,;:—–-]+$/, '')}…`);
