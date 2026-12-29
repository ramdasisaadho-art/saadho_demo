import { Button } from '#components/Button.jsx';
import { cx } from '#lib/cx.js';
import { FoldPanel, FoldPaper } from './FoldPaper.jsx';
import { GiftChoice, GiftHead } from './FoldGift.jsx';
import './fold-letter.css';

/**
 * The letter: the form as it lies on the page, a sheet folded in three. On a phone it is still closed: its name, its tabs, its button.
 * Its button opens it (FoldForm.jsx), and what stands on it goes along: refs says where that is.
 * refs: { letter, head, choice, button }
 */
export function FoldLetter({ id, words, gift, slides, onOpen, isOpen, refs }) {
  const { form, dana, hero } = words;
  const faces = Object.fromEntries(hero.slides.map((slide) => [slide.key, { label: slide.buttons[0].label }]));
  const isMonthly = gift.tab === 'monthly';
  return (
    <FoldPaper className="fold-letter" ref={refs.letter}>
      <FoldPanel className="fold-letter__head" lean="out">
        <GiftHead as="h1" form={form} sanskrit={dana.sanskrit} gift={gift} slides={slides} ref={refs.head} />
      </FoldPanel>
      <FoldPanel className="fold-letter__choice" lean="in">
        <GiftChoice id={`${id}-letter`} form={form} gift={gift} slides={slides} ref={refs.choice} />
      </FoldPanel>
      <FoldPanel className="fold-letter__call" lean="out">
        <Button
          ref={refs.button}
          className="fold-letter__button"
          faces={{ ...faces, any: { label: form.button } }}
          face={slides.offers?.key ?? 'any'}
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
        />
        <div className="fold-letter__notes t-meta">
          <p className={cx('fold-letter__note', !isMonthly && 'is-on')} aria-hidden={isMonthly}>{form.note}</p>
          <p className={cx('fold-letter__note', isMonthly && 'is-on')} aria-hidden={!isMonthly}>{form.amount.monthlyNote}</p>
        </div>
      </FoldPanel>
    </FoldPaper>
  );
}
