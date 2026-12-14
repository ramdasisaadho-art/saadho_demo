import { LinkGroups } from '../LinkGroups.jsx';
import { Logo } from '../Logo.jsx';
import { useNavContent } from '../nav/navContent.js';
import './footer-links.css';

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

/** The footer's words, shared by every footer (navData.js footer): the brand and its note, the
 *  sections, and the base row. Sections without pages share the first column, as plain links;
 *  each section with pages has a column of its own, headed by its name (its page) over its
 *  pages in their groups. The columns wrap to fit the width, however many there are.
 *  A footer draws its own ground and sets the colours (see footer-links.css) on itself. */
export function FooterLinks() {
  const { footer } = useNavContent();
  const plain = footer.sections.filter((s) => s.items.length === 0);
  const columns = footer.sections.filter((s) => s.items.length > 0);
  return (
    <>
      <div className="container footer-links__top">
        <div className="footer-links__brand">
          <Logo className="footer-links__logo" />
          {footer.note && <p>{footer.note}</p>}
        </div>
        <nav className="footer-links__cols" aria-label="Footer">
          {plain.length > 0 && <LinkList items={plain} />}
          {columns.map((s) => (
            <div key={s.key}>
              <p className="footer-links__title t-label">
                <a href={s.href}>{s.label}</a>
              </p>
              <LinkGroups groups={s.groups} className="footer-links__groups" labelClassName="footer-links__group">
                {(items) => <LinkList items={items} />}
              </LinkGroups>
            </div>
          ))}
        </nav>
      </div>
      <div className="container footer-links__base t-meta">
        <span>
          © {new Date().getFullYear()} {footer.copyright}
        </span>
        {footer.links.map((l) => (
          <a key={l.href + l.label} href={l.href}>
            {l.label}
          </a>
        ))}
      </div>
    </>
  );
}
