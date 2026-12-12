import { Logo } from './Logo.jsx';
import { useNavContent } from './nav/navContent.js';
import './footer.css';

/** Placeholder footer: the sections the navigation content lists for it (navData.js
 *  footer), each heading its own page, with all its pages. Final content to be decided. */
export function Footer() {
  const { footer: groups } = useNavContent();
  return (
    <footer className="footer" data-nav="dark">
      <div className="container footer__top">
        <div className="footer__brand">
          <Logo className="footer__logo" />
          <p>Sunday Satsang with Gurudev, every week at 8:00 AM IST.</p>
        </div>
        <nav className="footer__cols" aria-label="Footer">
          {groups.map((g) => (
            <div key={g.key}>
              <p className="footer__title">
                <a href={g.href}>{g.label}</a>
              </p>
              <ul>
                {g.items.map((l) => (
                  <li key={l.href + l.label}>
                    <a href={l.href}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="container footer__base">
        <span>© {new Date().getFullYear()} Saadho</span>
        <a href="#/privacy">Privacy</a>
        <a href="#/contact">Contact</a>
      </div>
    </footer>
  );
}
