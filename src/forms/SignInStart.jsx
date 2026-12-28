import { useEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { RichText } from '#components/RichText.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { looksForeign } from './signInContact.js';

/**
 * The first step of SignInForm: an Indian mobile's number, or an email address, and the other of the two a press away.
 * contact: { via: 'mobile' | 'email', mobile, email }, write(change): what is written; isRight: a code can be sent there
 * agree, links: the terms, under the button
 * takesFocus: one has come back to it, so the field is ready for typing
 */
export function SignInStart({ ref, className, words, agree, links, idPrefix, contact, write, isRight, takesFocus, onSend }) {
  const { via, mobile, email } = contact;
  const foreign = via === 'mobile' && looksForeign(mobile);
  const field = useRef(null);
  const [switched, setSwitched] = useState(false);
  const turn = () => {
    setSwitched(true);
    write({ via: via === 'mobile' ? 'email' : 'mobile' });
  };
  // The button that was pressed goes with the field it stood under, so the other field takes the focus
  const ready = takesFocus || switched;
  useEffect(() => {
    if (ready) field.current?.focus();
  }, [via, ready]);

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (isRight) onSend();
      }}
    >
      <div key={via} className={cx('field', switched && 'signin__swap')}>
        {via === 'mobile' ? (
          <>
            <label className="t-meta t-strong" htmlFor={`${idPrefix}-mobile`}>
              {words.mobile}
            </label>
            <div className="signin__tel">
              <span className="signin__prefix" aria-hidden="true">
                +91
              </span>
              <input
                ref={field}
                id={`${idPrefix}-mobile`}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder={words.mobileExample}
                aria-describedby={`${idPrefix}-help`}
                value={mobile}
                onChange={(e) => write({ mobile: e.target.value })}
              />
            </div>
            <p key={foreign ? 'foreign' : 'ok'} id={`${idPrefix}-help`} className={cx('field__help t-meta', foreign && 'signin__hint')} aria-live="polite">
              {foreign ? words.mobileForeign : words.mobileHelp}
            </p>
          </>
        ) : (
          <>
            <label className="t-meta t-strong" htmlFor={`${idPrefix}-email`}>
              {words.email}
            </label>
            <input
              ref={field}
              id={`${idPrefix}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder={words.emailExample}
              aria-describedby={`${idPrefix}-help`}
              value={email}
              onChange={(e) => write({ email: e.target.value })}
            />
            <p id={`${idPrefix}-help`} className="field__help t-meta">
              {words.emailHelp}
            </p>
          </>
        )}
        {/* Codes are texted to Indian mobiles only, so the other way is always one tap away */}
        <button
          type="button"
          className="signin__link signin__switch t-meta t-strong"
          onClick={turn}
        >
          {via === 'mobile' ? words.useEmail : words.useMobile} <ArrowIcon className="icon-arrow--sm" />
        </button>
      </div>

      <Button type="submit" className="signin__submit" disabled={!isRight} iconAfter={<ArrowIcon />}>
        {words.sendCode}
      </Button>
      {links.length > 0 && (
        <p className="signin__legal t-meta">
          {agree}{' '}
          <RichText value={links.flatMap((l, i) => [
            i === 0 ? '' : i === links.length - 1 ? ' and ' : ', ',
            { text: l.label, href: l.href },
          ])} />
          .
        </p>
      )}
    </form>
  );
}
