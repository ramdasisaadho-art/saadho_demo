import { useEffect, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { ANY_CODE } from '#lib/preview.js';

/**
 * The second step of SignInForm: the six digits that were sent, a box each; the first is ready for typing.
 * code, setCode: the digits; via: 'mobile' | 'email', sentTo: where they were sent
 */
export function SignInCode({ ref, className, words, idPrefix, via, sentTo, code, setCode, onBack, onDone }) {
  const boxes = useRef([]);
  const isWhole = code.every((d) => d !== '');
  useEffect(() => boxes.current[0]?.focus(), []);

  const setDigit = (i, v) => {
    const digits = v.replace(/\D/g, '');
    const next = [...code];
    if (digits.length > 1) {
      // Pasted the whole code
      digits.slice(0, 6 - i).split('').forEach((d, k) => (next[i + k] = d));
      setCode(next);
      boxes.current[Math.min(i + digits.length, 5)]?.focus();
      return;
    }
    next[i] = digits;
    setCode(next);
    if (digits && i < 5) boxes.current[i + 1]?.focus();
  };

  const onKey = (i, e) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) boxes.current[i - 1]?.focus();
  };

  return (
    <form
      ref={ref}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (isWhole) onDone();
      }}
    >
      <div className="field">
        <label className="t-meta t-strong" htmlFor={`${idPrefix}-otp-0`}>
          {words.codeSent} <span className="signin__to">{sentTo}</span>
        </label>
        <div className="field__otp">
          {code.map((d, i) => (
            <input
              key={i}
              id={`${idPrefix}-otp-${i}`}
              ref={(el) => (boxes.current[i] = el)}
              className={d ? 'is-filled' : undefined}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              aria-label={`Digit ${i + 1}`}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
            />
          ))}
        </div>
        <p className="field__help t-meta">
          {via === 'email' && `${words.emailCodeHelp} `}
          {ANY_CODE}
        </p>
      </div>
      <Button type="submit" className="signin__submit" disabled={!isWhole} iconAfter={<ArrowIcon />}>
        {words.submit}
      </Button>
      <div className="signin__links">
        <button type="button" className="signin__link t-meta t-strong" onClick={onBack}>
          <ArrowIcon className="icon-arrow--sm signin__back" /> {via === 'mobile' ? words.changeMobile : words.changeEmail}
        </button>
        <button type="button" className="signin__link t-meta t-strong">
          {words.resend}
        </button>
      </div>
    </form>
  );
}
