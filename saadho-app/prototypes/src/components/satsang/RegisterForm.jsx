import { useRef, useState } from 'react';
import { ArrowLeft, Check, Mail, MessageCircle } from 'lucide-react';
import { Button } from '../Button.jsx';
import { ArrowIcon } from '../icons/BrushIcons.jsx';
import { Mark } from '../Logo.jsx';
import { formatDay } from '../../lib/satsang.js';
import './form.css';

const STEPS = ['phone', 'otp', 'details', 'done'];

/**
 * Satsang registration: mobile → one-time code → details → done.
 * Prototype only: any 6 digits are accepted as the code.
 */
export function RegisterForm({ intro, session, onDone }) {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState({ code: '+91', number: '' });
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const index = STEPS.indexOf(step);

  const phoneOk = phone.number.replace(/\D/g, '').length >= 7;
  const otpOk = otp.every((d) => d !== '');

  const setDigit = (i, v) => {
    const digits = v.replace(/\D/g, '');
    if (digits.length > 1) {
      // Pasted the whole code
      const next = [...otp];
      digits.slice(0, 6 - i).split('').forEach((d, k) => (next[i + k] = d));
      setOtp(next);
      otpRefs.current[Math.min(i + digits.length, 5)]?.focus();
      return;
    }
    const next = [...otp];
    next[i] = digits;
    setOtp(next);
    if (digits && i < 5) otpRefs.current[i + 1]?.focus();
  };

  const onOtpKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  return (
    <div className="rform">
      {step !== 'done' && (
        <>
          <p className="rform__intro">{intro}</p>
          <ol className="rform__progress" aria-label={`Step ${index + 1} of 3`}>
            {[0, 1, 2].map((i) => (
              <li key={i} className={i <= index ? 'is-on' : ''} />
            ))}
          </ol>
        </>
      )}

      {step === 'phone' && (
        <form
          className="rform__step"
          onSubmit={(e) => {
            e.preventDefault();
            if (phoneOk) setStep('otp');
          }}
        >
          <div className="field">
            <label htmlFor="rf-phone">Mobile number</label>
            <div className="field__phone">
              <select
                aria-label="Country code"
                value={phone.code}
                onChange={(e) => setPhone({ ...phone, code: e.target.value })}
              >
                <option value="+91">🇮🇳 +91</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+61">🇦🇺 +61</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+65">🇸🇬 +65</option>
              </select>
              <input
                id="rf-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="98765 43210"
                value={phone.number}
                onChange={(e) => setPhone({ ...phone, number: e.target.value })}
              />
            </div>
            <p className="field__help">We’ll send a one-time code to confirm it’s you.</p>
          </div>
          <Button type="submit" className="rform__submit" disabled={!phoneOk} iconAfter={<ArrowIcon />}>
            Send code
          </Button>
        </form>
      )}

      {step === 'otp' && (
        <form
          className="rform__step"
          onSubmit={(e) => {
            e.preventDefault();
            if (otpOk) setStep('details');
          }}
        >
          <div className="field">
            <label htmlFor="rf-otp-0">
              Enter the 6-digit code sent to {phone.code} {phone.number}
            </label>
            <div className="field__otp">
              {otp.map((d, i) => (
                <input
                  key={i}
                  id={`rf-otp-${i}`}
                  ref={(el) => (otpRefs.current[i] = el)}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  aria-label={`Digit ${i + 1}`}
                  value={d}
                  onChange={(e) => setDigit(i, e.target.value)}
                  onKeyDown={(e) => onOtpKey(i, e)}
                />
              ))}
            </div>
            <p className="field__help">Prototype: any 6 digits will do.</p>
          </div>
          <Button type="submit" className="rform__submit" disabled={!otpOk} iconAfter={<ArrowIcon />}>
            Verify
          </Button>
          <div className="rform__links">
            <button type="button" className="rform__link" onClick={() => setStep('phone')}>
              <ArrowLeft aria-hidden="true" /> Change number
            </button>
            <button type="button" className="rform__link">
              Resend code
            </button>
          </div>
        </form>
      )}

      {step === 'details' && (
        <form
          className="rform__step"
          onSubmit={(e) => {
            e.preventDefault();
            setStep('done');
          }}
        >
          <div className="field-row">
            <Field id="rf-first" label="First name" autoComplete="given-name" required />
            <Field id="rf-last" label="Last name" autoComplete="family-name" required />
          </div>
          <Field id="rf-email" label="Email" type="email" autoComplete="email" required />
          <div className="field-row field-row--3">
            <Field id="rf-country" label="Country" autoComplete="country-name" defaultValue="India" required />
            <Field id="rf-state" label="State" autoComplete="address-level1" required />
            <Field id="rf-city" label="City" autoComplete="address-level2" required />
          </div>
          <Field id="rf-dob" label="Date of birth" type="date" autoComplete="bday" required />
          <Button type="submit" className="rform__submit">
            Join Satsang
          </Button>
        </form>
      )}

      {step === 'done' && (
        <div className="rform__done">
          <span className="rform__check">
            <Check aria-hidden="true" />
          </span>
          <h3>You are registered</h3>
          <p className="muted">
            Your live link for <strong>{formatDay(session.start)}</strong>
            {session.language ? ` (${session.language})` : ''} will reach you here:
          </p>
          <ul className="rform__channels">
            <li>
              <Mail aria-hidden="true" /> By email
            </li>
            <li>
              <MessageCircle aria-hidden="true" /> In the Saadho Satsang WhatsApp Community
            </li>
          </ul>
          <p className="rform__note">The live link opens after 7:30 AM IST on Satsang Sundays.</p>
          <Mark className="rform__mark" />
          <Button className="rform__submit" variant="secondary" onClick={onDone}>
            Close
          </Button>
        </div>
      )}
    </div>
  );
}

function Field({ id, label, type = 'text', ...rest }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} {...rest} />
    </div>
  );
}
