import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import './cards-facts.css';

/** What is known of the campaign, when and for how many, and the way to more. slide: of words.hero.slides */
export function CardsFacts({ slide, className }) {
  const { facts, last, buttons } = slide;
  const more = buttons.find(({ to }) => to);
  return (
    <div className={cx('dana-cards-facts', className)}>
      <Facts facts={facts} className="dana-cards-facts__line t-statement-xs" />
      <MoreLink className="dana-cards-facts__more" hint={last} label={more.label} href={more.to} />
    </div>
  );
}
