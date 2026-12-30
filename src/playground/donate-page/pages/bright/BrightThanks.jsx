import { useEffect, useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../given/giving.js';
import { BrightLight } from './BrightLight.jsx';
import { PICTURES } from './pictures.js';
import './bright-thanks.css';

/**
 * The offering is received: out of nothing but light comes the one picture of the page that fills the screen, Gurudev smiling, and the thanks stand in it.
 * isLight: the sun has filled the screen (BrightSun). Until then it waits behind it, unseen, and its picture is made ready
 */
export function BrightThanks({ done, gift, isLight, onAgain }) {
  const title = useRef(null);
  useEffect(() => {
    if (isLight) title.current.focus({ preventScroll: true });
  }, [isLight]);
  const { amount, cause, monthly } = gift.summary;
  return (
    <section className={cx('bright-thanks page-part', !isLight && 'is-behind')} data-nav="dark" aria-labelledby="bright-thanks-title">
      <BrightLight className="bright-thanks__light" picture={PICTURES.thanks} from="right" lit={isLight} first>
        <span className="bright-thanks__shade" />
      </BrightLight>
      <div className="container bright-thanks__stand">
        <p className="bright-thanks__sum t-label">{rupees(amount)} · {cause.name}</p>
        <h2 ref={title} tabIndex={-1} className="bright-thanks__title t-title" id="bright-thanks-title">{done.title}</h2>
        <p className="t-lede">{monthly ? done.monthly : done.text}</p>
        <button type="button" className="bright-thanks__again t-meta t-strong" onClick={onAgain}>
          {done.again} <ArrowIcon className="icon-arrow--sm" />
        </button>
      </div>
    </section>
  );
}
