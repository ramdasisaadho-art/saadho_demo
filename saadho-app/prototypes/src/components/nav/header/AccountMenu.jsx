import { cx } from '../../../lib/cx.js';
import { Avatar, whoLabel } from '../../Avatar.jsx';
import { ArrowList } from '../../ArrowList.jsx';
import { SignOutIcon } from '../../icons/BrushIcons.jsx';
import { useNavContent } from '../navContent.js';
import { DropCard } from './DropCard.jsx';
import './account-menu.css';

/**
 * You, once signed in: the same quiet brush figure for everyone (your photo waits inside
 * the card). It bows on hover, and ink soaks up into it while your card is open. The
 * card: who you are, your Sadhana Space pages, and Sign out (account-menu.css).
 *
 * menus: useNavMenus(); swap: useAccountSwap() (Sign out folds the card first).
 */
export function AccountMenu({ user, menus, swap, onSignOut }) {
  const { account } = useNavContent();
  const who = whoLabel(user);
  return (
    <div
      ref={swap.itemRef}
      {...menus.itemProps('account', {
        className: cx('nav__item--account', swap.arriving && 'is-arriving', swap.leaving && 'is-leaving'),
      })}
    >
      <Avatar as="a" className="nav__avatar" href="#/mss" aria-label="My Sadhana Space" aria-controls="drop-account" />
      <DropCard id="drop-account" className="nav__drop--account">
        <div className="nav__drop-head">
          <Avatar user={user} size="md" className="nav__drop-face" aria-hidden="true" />
          <div>
            {/* Who you are signed in as: your name, or (none yet) what you signed in with */}
            <p className={cx('nav__drop-name', !user.name?.trim() && 'nav__drop-name--contact')} title={who}>
              {who}
            </p>
            <p className="nav__drop-title t-label">My Sadhana Space</p>
          </div>
        </div>
        <ArrowList items={account} size="sm" className="nav__drop-links" onNavigate={menus.close} />
        <button className="nav__drop-signout t-label" onClick={() => swap.afterFold(() => onSignOut?.())}>
          <SignOutIcon />
          <span>Sign out</span>
        </button>
      </DropCard>
    </div>
  );
}
