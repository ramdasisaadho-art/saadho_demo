import { useEffect, useRef } from 'react';
import { ArrowIcon, InkLine } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { AnsweredLine } from '#forms/AnsweredLine.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { BesideAbout } from './BesideAbout.jsx';
import { BesideGift } from './BesideGift.jsx';
import { offeringLine } from './offering.js';
import './beside-giving.css';

/**
 * The giving. On a laptop a column that stays beside the photographs, and turns to "About you" in its own place; on a phone the first screen: a photograph,
 * the page's name on it, and the giving on a card over its edge.
 * photo: the first screen's;  cardRef: the card, for the phone's bar, which comes once it has gone;  seenRef: useSceneSeen's, for the first screen
 * isAbout: the column has turned;  onOffer(event): the button was pressed
 */
export function BesideGiving({ id, gift, words, names, photo, cardRef, seenRef, isAbout, onOffer }) {
  const { form, hero, bar } = words;
  // "Dāna: A Sacred Offering": the name, and under its end what it is
  const [name] = form.heading.split(':');
  return (
    <div className="beside-giving">
      <div className="beside-giving__stays no-bar" ref={seenRef}>
        <div className="beside-giving__photo" data-nav="dark">
          <Photo photo={{ ...photo, position: photo.narrow }} sizes="100vw" eager fetchPriority="high" />
        </div>
        <h1 className="beside-giving__title" aria-label={form.heading}>
          <span className="beside-giving__name t-display">{name}</span>
          <span className="beside-giving__line t-title-s">{bar.line}</span>
        </h1>
        <div className="beside-giving__card" ref={cardRef}>
          {isAbout ? (
            <About id={id} gift={gift} form={form} />
          ) : (
            <div className="beside-giving__gift" key="gift">
              <BesideGift gift={gift} form={form} names={names} note={hero.note}>
                <PanelAction face="offer" faces={{ offer: { label: form.button, icon: <ArrowIcon /> } }} onClick={onOffer} />
              </BesideGift>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** The column, turned: what was chosen in one line, which leads back, and the person's details. */
function About({ id, gift, form }) {
  const title = useRef(null);
  useEffect(() => title.current.focus({ preventScroll: true }), []);
  return (
    <form
      className="beside-giving__about"
      noValidate
      aria-labelledby={`${id}-about`}
      aria-busy={gift.isSending || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        gift.submit();
      }}
    >
      <AnsweredLine className="beside-giving__chosen t-statement-s" edit={form.edit} onClick={gift.back}>
        <span className="beside-giving__said">{offeringLine(gift.summary, form)}</span>
        <InkLine className="ink-line--writing" />
      </AnsweredLine>
      <h2 className="beside-giving__about-title t-heading-l" id={`${id}-about`} ref={title} tabIndex={-1}>{form.steps.details}</h2>
      <BesideAbout id={id} gift={gift} form={form} />
      <div className="beside-giving__send">
        <PanelAction type="submit" face="send" busy={gift.isSending} sending={form.sending} faces={{ send: { label: form.button, icon: <ArrowIcon /> } }} />
        {gift.isFailed && <p className="beside-giving__failed t-body-s" role="alert">{form.failure}</p>}
        <p className="beside-giving__note t-body-s">{gift.tab === 'monthly' ? form.amount.monthlyNote : form.note}</p>
      </div>
    </form>
  );
}
