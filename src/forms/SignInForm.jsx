import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated } from '#lib/hooks.js';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { useNavContent } from '#nav/navContent.js';
import { SignInCode } from './SignInCode.jsx';
import { SignInDone } from './SignInDone.jsx';
import { SignInStart } from './SignInStart.jsx';
import { emailOk, inIndia, mobileOk, prettyMobile } from './signInContact.js';
import './form.css';
import './signin.css';

const NO_CODE = ['', '', '', '', '', ''];

/* Deliberate pauses (not animation timings): how long "You're signed in." stays to be
   read before the form hands over, and when a form that's still around resets */
const READ_MS = 1100;
const RESET_MS = 2400;

/**
 * Quick sign-in, the same way people register for Satsang: a one-time code, then a quiet
 * confirmation. Used in the header's card and in the phone menu.
 *
 * Codes are texted to Indian mobiles only, so the first step starts on mobile in India and
 * on email elsewhere (by time zone), with the other a tap away under the field ("Use email
 * instead"). The mobile field is a +91 box beside the number's own; if what's typed can't
 * be an Indian mobile, the help line says so and the link under it is the way forward.
 * Its words are the content's (signIn: content/site/sign-in.yaml).
 *
 * Its three steps are SignInStart, SignInCode and SignInDone. Moving between them, the current one fades where it is,
 * and as the last of it goes the next settles in line by line (never on first mount: the card or menu brings that in). Once the code
 * is accepted, a thin clay circle and check draw themselves beside "You're signed in."
 * and only then is onSignedIn called, so the card can fold away calmly.
 *
 * Prototype only: any 6 digits are accepted as the code.
 * idPrefix keeps ids unique when two copies are on the page (header + phone menu).
 * onStepChange(step): 'start' | 'otp' | 'done', so a container can stay open through
 *   the "You're signed in." moment (the header's card does).
 */
export function SignInForm({ idPrefix = 'si', onSignedIn, onStepChange }) {
  const { signIn } = useNavContent();
  const words = signIn.form;
  const [step, setStep] = useState('start');
  const away = useHydrated() && !inIndia();
  // The way (via) they chose, or else the one for where they are, known once in the browser
  const [written, setWritten] = useState({ via: null, mobile: '', email: '' });
  const contact = { ...written, via: written.via ?? (away ? 'email' : 'mobile') };
  const { via, mobile, email } = contact;
  const [code, setCode] = useState(NO_CODE);
  // Animate only what the person did: moves between steps
  const [moved, setMoved] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const stepEl = useRef(null);
  const sentTo = via === 'mobile' ? prettyMobile(mobile) : email.trim();

  // Tell the container which step is on show
  const tellStep = useEffectEvent(() => onStepChange?.(step));
  useEffect(() => {
    tellStep();
  }, [step]);

  const nextStep = useRef(null);
  const goStep = (next) => {
    if (leaving) return;
    nextStep.current = next;
    setLeaving(true);
  };
  useEffect(() => {
    if (!leaving) return;
    // Just the step's lines fading (.signin > *), not a field's focus colour or the card
    // around the form still settling in
    const form = stepEl.current;
    const fading = (t) => t.transitionProperty === 'opacity' && t.effect.target.parentElement === form;
    return onceDone(afterTransitions(form, fading), () => {
      setLeaving(false);
      setMoved(true);
      setStep(nextStep.current);
    });
  }, [leaving]);

  // Signed in: let the check draw and the words be read, then hand over; if this form
  // is still around afterwards (it usually isn't), be ready for next time
  const signedIn = useEffectEvent(() => onSignedIn?.(sentTo));
  useEffect(() => {
    if (step !== 'done') return;
    // Hands over the number or email they signed in with, shown in their card
    const handOver = setTimeout(() => signedIn(), READ_MS);
    const reset = setTimeout(() => {
      setMoved(false);
      setStep('start');
      setCode(NO_CODE);
    }, RESET_MS);
    return () => {
      clearTimeout(handOver);
      clearTimeout(reset);
    };
  }, [step]);

  const frame = { ref: stepEl, className: cx('signin', moved && 'signin--enter', leaving && 'is-leaving'), words };

  if (step === 'done') return <SignInDone {...frame} />;
  if (step === 'otp') {
    return <SignInCode {...frame} idPrefix={idPrefix} via={via} sentTo={sentTo} code={code} setCode={setCode} onBack={() => goStep('start')} onDone={() => goStep('done')} />;
  }
  return (
    <SignInStart
      {...frame}
      agree={signIn.agree}
      links={signIn.links}
      idPrefix={idPrefix}
      contact={contact}
      write={(change) => setWritten((was) => ({ ...was, ...change }))}
      isRight={via === 'mobile' ? mobileOk(mobile) : emailOk(email)}
      takesFocus={moved}
      onSend={() => goStep('otp')}
    />
  );
}
