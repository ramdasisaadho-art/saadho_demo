import { ArrowRight } from 'lucide-react';
import { cx } from '../../../lib/cx.js';
import { formatDay } from '../../../lib/satsang.js';
import { Avatar } from '../../Avatar.jsx';
import { Button } from '../../Button.jsx';
import { useNavContent } from '../navContent.js';
import './menu.css';

/**
 * The menu's first level: the sections in light Fraunces, with air between them,
 * resting in the middle of the page (the current one in clay, on the logo's lower
 * wave); the next Satsang above the foot when featured; Donate and the account at the
 * foot, as at the header's right end.
 *
 * A section (or Donate) with pages opens its own level, as it opens a panel on laptops;
 * one without pages is simply a link. All of it comes from the navigation content.
 *
 * view: the level on show (null here); go(key): opens a level; onNavigate: closes the
 * menu as a link is followed. live / feature: see MenuOverlay.
 */
export function MenuRoot({ view, active, live, feature, user, go, onNavigate }) {
  const nav = useNavContent();
  const liveKey = live ? nav.live?.section : null;
  const { donate } = nav;

  return (
    <div className={cx('menu__level', 'menu__root', view === null && 'is-shown')} inert={view !== null}>
      <ul className="menu__sections">
        {nav.sections.map((s, i) => {
          const className = cx('menu__section', active === s.key && 'is-current');
          const label = (
            <>
              {s.label}
              {liveKey === s.key && <span className="menu__live t-label">{nav.live.label}</span>}
            </>
          );
          return (
            <li key={s.key} className="menu__rise" style={{ '--i': i }}>
              {s.items.length > 0 ? (
                <button className={className} aria-controls={`menu-${s.key}`} aria-expanded={view === s.key} onClick={() => go(s.key)}>
                  {label}
                </button>
              ) : (
                <a className={className} href={s.href} onClick={onNavigate}>
                  {label}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      {feature && nav.live && <NextSatsang feature={feature} onNavigate={onNavigate} />}

      <div className="menu__foot menu__rise" style={{ '--i': nav.sections.length + 1 }}>
        {donate &&
          (donate.items.length > 0 ? (
            <Button
              variant="tint"
              className="menu__donate"
              aria-controls={`menu-${donate.key}`}
              aria-expanded={view === donate.key}
              onClick={() => go(donate.key)}
            >
              {donate.label}
            </Button>
          ) : (
            <Button variant="tint" href={donate.href} onClick={onNavigate} className="menu__donate">
              {donate.label}
            </Button>
          ))}
        {user ? (
          <button className="menu__account t-label" aria-controls="menu-account" aria-expanded={view === 'account'} onClick={() => go('account')}>
            {/* The header's figure in its fine circle; who you are waits inside */}
            <Avatar aria-hidden="true" />
            My Sadhana Space
          </button>
        ) : (
          <button className="menu__account t-label" aria-controls="menu-signin" aria-expanded={view === 'signin'} onClick={() => go('signin')}>
            Sign in
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * The next Satsang as one quiet doorway (preview: ?menu=next): a small label, the day,
 * its time and language, and the way in (the live section's page, or the Live page
 * once its doors are open).
 */
function NextSatsang({ feature, onNavigate }) {
  const nav = useNavContent();
  const { session, status } = feature;
  const section = nav.sections.find((s) => s.key === nav.live.section);
  const label = status === 'live' ? 'Live now' : status === 'open' ? 'The doors are open' : 'Next Satsang';
  return (
    <a
      className="menu__next menu__rise"
      href={status === 'upcoming' ? section.href : nav.live.href}
      onClick={onNavigate}
      style={{ '--i': nav.sections.length }}
    >
      <span className="menu__next-label t-label">{label}</span>
      <span className="menu__next-day">{formatDay(session.start)}</span>
      <span className="menu__next-meta">
        8:00 – 9:00 AM IST{session.language ? ` · ${session.language}` : ''}
      </span>
      <span className="menu__next-cta t-label">
        {status === 'upcoming' ? 'Join on Sunday' : 'Join now'} <ArrowRight aria-hidden="true" />
      </span>
    </a>
  );
}
