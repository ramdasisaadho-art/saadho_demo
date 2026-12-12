import { cx } from '../../../lib/cx.js';
import { Avatar, whoLabel } from '../../Avatar.jsx';
import { BloomPhoto } from '../../BloomPhoto.jsx';
import { MoreLink } from '../../MoreLink.jsx';
import { SignOutIcon } from '../../icons/BrushIcons.jsx';
import { SignInForm } from '../../SignInForm.jsx';
import { useNavContent } from '../navContent.js';
import { MenuLevel } from './MenuLevel.jsx';
import './menu.css';

/** Pages as centred lines in light Fraunces, rising in from --i = `from`. */
function MenuLinks({ items, from, onNavigate }) {
  return (
    <ul className="menu__links">
      {items.map((l, j) => (
        <li key={l.href + l.label} className="menu__rise" style={{ '--i': from + j }}>
          <a href={l.href} onClick={onNavigate}>
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * A section (or Donate): its name (tap to go back), its pages, a helpful link under them,
 * and its photo printed onto the paper along the bottom, opening in black and white as
 * colour blooms from the face (the header's panel, stacked). The same NavSection the
 * header's panel shows (navContent.js).
 * open: the menu itself is open (the photo plays only then).
 */
export function SectionLevel({ section, shown, open, onBack, onNavigate }) {
  const { photo } = section;
  return (
    <MenuLevel
      id={`menu-${section.key}`}
      title={section.label}
      shown={shown}
      onBack={onBack}
      media={photo && <BloomPhoto photo={photo} shown={open && shown} decorative className="menu__photo" />}
    >
      <MenuLinks items={section.items} from={1} onNavigate={onNavigate} />
      {section.footer && (
        <MoreLink
          hint={section.footer.hint}
          label={section.footer.label}
          href={section.footer.href}
          onClick={onNavigate}
          className="menu__more menu__rise"
          style={{ '--i': section.items.length + 1 }}
        />
      )}
    </MenuLevel>
  );
}

/** Your Sadhana Space: who you are (as in the header's card), your pages, Sign out. */
export function AccountLevel({ user, shown, onBack, onNavigate, onSignOut }) {
  const { account } = useNavContent();
  return (
    <MenuLevel id="menu-account" title="My Sadhana Space" shown={shown} plain onBack={onBack}>
      <div className="menu__who menu__rise" style={{ '--i': 1 }}>
        <Avatar user={user} size="lg" aria-hidden="true" />
        <p className={cx('menu__who-name', !user.name?.trim() && 'menu__who-name--contact')}>{whoLabel(user)}</p>
      </div>
      <MenuLinks items={account} from={2} onNavigate={onNavigate} />
      <button className="menu__signout t-label menu__rise" style={{ '--i': account.length + 2 }} onClick={onSignOut}>
        <SignOutIcon />
        <span>Sign out</span>
      </button>
    </MenuLevel>
  );
}

/** The quick sign-in (number → one-time code), centred. */
export function SignInLevel({ shown, onBack, onSignedIn }) {
  return (
    <MenuLevel id="menu-signin" title="Sign in" shown={shown} plain onBack={onBack}>
      <p className="menu__lede menu__rise" style={{ '--i': 1 }}>
        Welcome back to your Sadhana Space.
      </p>
      <div className="menu__form menu__rise" style={{ '--i': 2 }}>
        <SignInForm idPrefix="menu-si" onSignedIn={onSignedIn} />
      </div>
    </MenuLevel>
  );
}
