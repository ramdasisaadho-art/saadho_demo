import { useImperativeHandle, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { rupees } from '../../../given/giving.js';
import { DoorPhoto } from '../DoorPhoto.jsx';
import { causePhoto } from '../photos.js';
import './give-photo.css';

/**
 * What lies on the sheet from edge to edge: the photograph of the cause, and on it "Your offering goes to", the cause and the amount. A press on the cause
 * brings the others up over it, and the photograph changes with the choice.
 * step:     'all' (a laptop), or a phone's step: in its second the cause is a line with the way back (onBack)
 * isShut, isFromDoor: the sheet is closed or closing, and it goes to a door: its photograph has the arch there
 * isWhole:  it is given: the photograph opens over the whole sheet
 * onChange(edit): makes a change that gives the photograph another height
 * ref:      { frame, picture() }: the frame, and the picture in it that is seen, which travel
 */
export function GivePhoto({ ref, gift, form, step, isShut, isFromDoor, isWhole, onBack, onChange }) {
  const frame = useRef(null);
  const pictures = useRef({});
  const chosen = useRef(null);
  const [isChoosing, setChoosing] = useState(false);
  const { summary, causes } = gift;
  const shown = causePhoto(gift.cause).name;
  // One picture for each, though two causes may share it
  const photos = [...new Map(causes.concat(summary.cause).map(({ key }) => [causePhoto(key).name, causePhoto(key)])).values()];

  useImperativeHandle(ref, () => ({ get frame() { return frame.current; }, picture: () => pictures.current[shown] }), [shown]);

  const choose = (key) => {
    onChange(() => {
      if (key) gift.setCause(key);
      setChoosing(false);
    });
    chosen.current?.focus({ preventScroll: true });
  };

  const isBack = step === 'details';
  const name = summary.cause.name;
  const amount = summary.amount > 0 && (
    <span className="doors-given__amount t-statement-m">
      {rupees(summary.amount)}{summary.monthly && <span className="doors-given__each t-body-s"> {form.amount.monthly}</span>}
    </span>
  );
  return (
    <>
      <div
        className={cx('doors-given', isShut && 'is-shut', isFromDoor && 'is-from-door', isWhole && 'is-whole')}
        data-step={step}
        data-choosing={isChoosing || undefined}
        ref={frame}
        data-stay
        aria-hidden="true"
      >
        <div className="doors-given__picture">
          {photos.map((photo) => (
            <DoorPhoto
              key={photo.name}
              ref={(el) => (pictures.current[photo.name] = el)}
              photo={{ ...photo, alt: '' }}
              className={cx('doors-given__photo', photo.name === shown && 'is-on')}
              sizes="720px"
            />
          ))}
        </div>
        <span className="doors-given__shade" />
      </div>
      {!isWhole && (
        <div className="doors-given__told" data-step={step} data-stay data-rise>
          <p className="t-body-s" id="doors-given-label">{form.cause.label}</p>
          {isBack ? (
            <button type="button" className="doors-given__cause" onClick={onBack}>
              <span className="t-heading">{name}</span>
              <span className="doors-given__edit t-body-s t-strong">{form.edit}</span>
            </button>
          ) : (
            <>
              <div className={cx('doors-given__others', isChoosing && 'is-open')} inert={!isChoosing}>
                <ul>
                  {causes.filter(({ key }) => key !== gift.cause).map((cause) => (
                    <li key={cause.key}><button type="button" className="doors-given__other t-heading" onClick={() => choose(cause.key)}>{cause.name}</button></li>
                  ))}
                </ul>
              </div>
              <button
                ref={chosen}
                type="button"
                className="doors-given__cause"
                aria-expanded={isChoosing}
                aria-describedby="doors-given-label"
                onClick={() => (isChoosing ? choose() : onChange(() => setChoosing(true)))}
              >
                <span className="t-heading">{name}</span>
                <PenIcon name="down" className="doors-given__chevron" />
              </button>
            </>
          )}
          {amount}
        </div>
      )}
    </>
  );
}
