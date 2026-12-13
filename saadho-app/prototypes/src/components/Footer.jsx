import { useRef } from 'react';
import { useInView } from '../lib/hooks.js';
import { cx } from '../lib/cx.js';
import sceneUrl from './backdrop/footer-scene.svg';
import { LinkGroups } from './LinkGroups.jsx';
import { Logo } from './Logo.jsx';
import { useNavContent } from './nav/navContent.js';
import './footer.css';

/** A list of links, plain. */
const LinkList = ({ items }) => (
  <ul>
    {items.map((l) => (
      <li key={l.href + l.label}>
        <a href={l.href}>{l.label}</a>
      </li>
    ))}
  </ul>
);

/** Placeholder footer: its words and the sections the navigation content lists for it
 *  (navData.js footer). Sections without pages share the first column, as plain links; each
 *  section with pages has a column of its own, headed by its name (its page) over its pages
 *  in their groups. The columns wrap to fit the width, however many there are.
 *  Its top edge carries the end of the Himalaya descent, one still picture (the mountains, the
 *  ashram, the dark ridge running into the footer). The browser fetches it only as the footer
 *  nears; it comes up out of the paper as the footer arrives. */
export function Footer() {
  const { footer } = useNavContent();
  const plain = footer.sections.filter((s) => s.items.length === 0);
  const columns = footer.sections.filter((s) => s.items.length > 0);
  const sceneRef = useRef(null);
  const arrived = useInView(sceneRef, 0.05);
  return (
    <footer className="footer t-body-s" data-nav="dark">
      {/* Decorative: the picture says nothing the footer's words don't */}
      <img
        ref={sceneRef}
        className={cx('footer__scene', arrived && 'is-in')}
        src={sceneUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
      />
      <div className="container footer__top">
        <div className="footer__brand">
          <Logo className="footer__logo" />
          {footer.note && <p>{footer.note}</p>}
        </div>
        <nav className="footer__cols" aria-label="Footer">
          {plain.length > 0 && <LinkList items={plain} />}
          {columns.map((s) => (
            <div key={s.key}>
              <p className="footer__title t-label">
                <a href={s.href}>{s.label}</a>
              </p>
              <LinkGroups groups={s.groups} className="footer__groups">
                {(items) => <LinkList items={items} />}
              </LinkGroups>
            </div>
          ))}
        </nav>
      </div>
      <div className="container footer__base t-meta">
        <span>
          © {new Date().getFullYear()} {footer.copyright}
        </span>
        {footer.links.map((l) => (
          <a key={l.href + l.label} href={l.href}>
            {l.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
