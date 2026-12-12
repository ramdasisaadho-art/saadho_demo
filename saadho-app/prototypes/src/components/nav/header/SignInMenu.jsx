import { useRef } from 'react';
import { cx } from '../../../lib/cx.js';
import { useNavContent } from '../navContent.js';
import { SignInForm } from '../../SignInForm.jsx';
import { DropCard } from './DropCard.jsx';
import './signin-menu.css';

/**
 * "Sign in", until someone signs in: it speaks like the section links, and opens a small
 * card with the quick sign-in (number → one-time code) on hover or tap (signin-menu.css).
 *
 * The card stays while someone types in it, and through the "You're signed in." moment
 * (it folds away by itself once read; SignInForm reports its step).
 * menus: useNavMenus(); swap: useAccountSwap() (signing in folds the card first).
 */
export function SignInMenu({ menus, swap, onSignIn }) {
  const { signIn } = useNavContent();
  const done = useRef(false);
  const open = menus.openKey === 'signin';
  return (
    <div
      ref={swap.itemRef}
      {...menus.itemProps('signin', {
        className: cx('nav__item--signin', swap.arriving && 'is-arriving', swap.leaving && 'is-leaving'),
        form: true,
        holdOpen: () => done.current,
      })}
    >
      <button className="nav__signin t-label" aria-expanded={open} aria-controls="drop-signin" onClick={menus.toggle('signin')}>
        {signIn.label}
        {/* Clay copy that blooms as the card unfolds, like the section links (nav-links.css) */}
        <span className="nav__link-bloom" aria-hidden="true">
          {signIn.label}
        </span>
      </button>
      <DropCard id="drop-signin" className="nav__drop--signin" inert={!open}>
        <p className="nav__drop-title t-label">{signIn.label}</p>
        {signIn.lede && <p className="nav__drop-lede">{signIn.lede}</p>}
        <SignInForm
          idPrefix="nav-si"
          onStepChange={(step) => (done.current = step === 'done')}
          onSignedIn={(contact) => swap.afterFold(() => onSignIn?.(contact))}
        />
      </DropCard>
    </div>
  );
}
