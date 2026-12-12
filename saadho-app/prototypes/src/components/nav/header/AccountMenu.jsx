import { cx } from '../../../lib/cx.js';
import { Avatar, whoLabel } from '../../Avatar.jsx';
import { ArrowList } from '../../ArrowList.jsx';
import { SignOutButton } from '../../SignOutButton.jsx';
import { useNavContent } from '../navContent.js';
import { DropCard } from './DropCard.jsx';
import './account-menu.css';

/**
 * You, once signed in: the same quiet brush figure for everyone (your photo waits inside
 * the card). It bows on hover, and ink soaks up into it while your card is open (Avatar,
 * pressable: the same as in the phone menu). The card: who you are, your Sadhana Space
 * pages, and Sign out (account-menu.css).
 *
 * menus: useNavMenus(); swap: useAccountSwap() (Sign out folds the card first).
 */
export function AccountMenu({ user, menus, swap, onSignOut }) {
  const { account } = useNavContent();
  const who = whoLabel(user);
  const open = menus.openKey === 'account';
  return (
    <div
      ref={swap.itemRef}
      {...menus.itemProps('account', {
        className: cx('nav__item--account', swap.arriving && 'is-arriving', swap.leaving && 'is-leaving'),
      })}
    >
      <Avatar
        as="a"
        pressable
        open={open}
        className="nav__avatar"
        href={account.href}
        aria-label={account.label}
        aria-expanded={open}
        aria-controls="drop-account"
      />
      <DropCard id="drop-account" className="nav__drop--account">
        <div className="nav__drop-head">
          <Avatar user={user} size="md" className="nav__drop-face" aria-hidden="true" />
          <div>
            {/* Who you are signed in as: your name, or (none yet) what you signed in with */}
            <p className={cx('nav__drop-name', !user.name?.trim() && 'nav__drop-name--contact')} title={who}>
              {who}
            </p>
            <p className="nav__drop-title t-label">{account.label}</p>
          </div>
        </div>
        <ArrowList items={account.items} size="sm" className="nav__drop-links" onNavigate={menus.close} />
        <SignOutButton className="nav__drop-signout" onClick={() => swap.afterFold(() => onSignOut?.())}>
          {account.signOut}
        </SignOutButton>
      </DropCard>
    </div>
  );
}
