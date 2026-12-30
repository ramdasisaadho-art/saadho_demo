import { flushSync } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { BesideAbout } from './BesideAbout.jsx';
import { BesideGift } from './BesideGift.jsx';
import { offeringLine } from './offering.js';
import { CAUSE_PHOTOS } from './photos.js';
import './beside-sheet.css';

/**
 * The giving as a sheet over the page: on a phone it opens out of the card or the bar, straight on the person's details; from the page's last button it begins with
 * what one gives. Across its top lies the photograph of what one gives to, with the offering on it.
 * isAside: the column has the person's details, and this one waits, closed: they are never drawn twice
 * controllerRef: UnfoldSheet's;  photoRef: the photograph's box, which grows into the thanks;  onStateChange, onClosed: UnfoldSheet's
 */
export function BesideSheet({ id, gift, words, names, isAside, controllerRef, photoRef, onStateChange, onClosed }) {
  const { form, hero } = words;
  const isGift = isAside || gift.step === 'gift';
  const photo = CAUSE_PHOTOS[gift.cause];

  async function turn(change) {
    const sheet = controllerRef.current;
    await sheet.change(() => flushSync(change), { leaving: sheet.lines.filter((el) => !el.matches('[data-stay]')) });
    sheet.scroll.scrollTop = 0;
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!isGift) return gift.submit();
    // (a missing amount is said where it stands)
    if (gift.amount) turn(gift.offer);
    else gift.offer();
  }

  return (
    <UnfoldSheet
      id={id}
      labelledBy={`${id}-title`}
      heading={{ id: `${id}-title`, text: isGift ? form.steps.gift : form.steps.details }}
      closeLabel={form.close}
      formId={`${id}-form`}
      controllerRef={controllerRef}
      onStateChange={onStateChange}
      onClosed={onClosed}
      busy={gift.isSending}
      error={gift.isFailed ? form.failure : undefined}
      onSubmit={onSubmit}
      ground={
        <div className="beside-sheet__photo" ref={photoRef}>
          <Photo key={photo.name} photo={{ ...photo, position: photo.narrow }} sizes="520px" eager />
          <p className="beside-sheet__offering">
            <span className="beside-sheet__says t-heading">{offeringLine(gift.summary, form)}</span>
            {!isGift && <button type="button" className="beside-sheet__edit t-body-s t-strong" onClick={() => turn(gift.back)}>{form.edit}</button>}
          </p>
        </div>
      }
      footer={
        <PanelAction
          type="submit"
          form={`${id}-form`}
          face={isGift ? 'next' : 'send'}
          busy={gift.isSending}
          sending={form.sending}
          faces={{ next: { label: form.continue, icon: <ArrowIcon /> }, send: { label: form.button, icon: <ArrowIcon /> } }}
          data-rise
        />
      }
    >
      {isGift ? (
        <div className="beside-sheet__gift" data-rise>
          <BesideGift gift={gift} form={form} names={names} note={hero.note} />
        </div>
      ) : (
        <>
          <BesideAbout id={id} gift={gift} form={form} />
          <p className="beside-sheet__note t-body-s" data-rise>{gift.tab === 'monthly' ? form.amount.monthlyNote : form.note}</p>
        </>
      )}
    </UnfoldSheet>
  );
}
