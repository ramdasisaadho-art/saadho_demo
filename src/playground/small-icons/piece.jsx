import { Fragment } from 'react';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import { YouIcon } from '#components/icons/BrushIcons.jsx';
import { StepBead, StepFlame, StepThread } from '#components/icons/StepMark.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { ICON_SET } from '#components/icons/iconSet.js';
import { artOf } from '#components/icons/strokes.js';
import { boldSet } from '#studies/icons/boldSet.js';
import './small-icons.css';

const networks = ['facebook', 'x', 'telegram', 'email'];
const marks = [
  ['Question', 'question', 15],
  ['Share', 'share', 16],
];

/** Both weights together at their reading sizes, including the last stroke of the registration line. */
function SmallIcons() {
  return (
    <div className="small-icons">
      {['Current', 'Bold brush'].map((label, i) => {
        const { shareSign: Sign = BrandSign, profile: Profile = YouIcon, quotation: Quote = QuoteIcon, stepBead: Bead = StepBead, stepThread: Thread = StepThread, stepFlame: Flame = StepFlame } = i ? boldSet : {};
        return (
          <section key={label} className="small-icons__set" aria-label={label}>
            <h2 className="small-icons__heading t-label">{label}</h2>
            <div className="small-icons__row">
              {networks.map((name) => <span data-greets="" key={name}><Sign name={name} ground="disc" /></span>)}
            </div>
            <div className="small-icons__row">
              {marks.map(([name, key, size]) => (
                <div className="small-icons__mark t-meta" key={key}>
                  <svg viewBox="0 0 32 32" width={size} height={size} fill="currentColor" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artOf((i && boldSet[key]) || ICON_SET[key]) }} />
                  {name}
                </div>
              ))}
              <div className="small-icons__mark t-meta"><Quote className="small-icons__quote" />Quotes</div>
              <div className="small-icons__mark t-meta"><Profile />Account</div>
            </div>
            <div className="small-icons__trail" aria-label="Registration steps" role="img">
              {[0, 1, 2].map((step) => (
                <Fragment key={step}>
                  <Bead className="small-icons__stop" />
                  <Thread stretch className="small-icons__rule" />
                </Fragment>
              ))}
              <Flame className="small-icons__flame" />
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default {
  part: ['every/icons'],
  tab: 'Small icons',
  about: 'Compare the Share panel, question and Share marks at 15 and 16 pixels, quotations, account and registration steps.',
  notes: 'The new set keeps the social symbols in their original shapes. The clay bubble gives the small question mark more contrast.',
  uses: [
    '/study/talks/the-mask-has-become-your-identity?icons=bold',
    '/study/programs/panchakshari?icons=bold#voices',
    '/study/programs/mahashivratri?icons=bold#registration',
  ],
  plays: null,
  on: ['paper', 'sand'],
  wide: true,
  tile: { width: 690 },
  draw: SmallIcons,
};
