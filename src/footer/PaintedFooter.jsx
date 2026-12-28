import { FooterLinks } from './FooterLinks.jsx';
import { FooterScene } from './FooterScene.jsx';
import './painted-footer.css';

/** The site's footer. The page runs out into the ashram's valley, one still painting, and the
 *  words (FooterLinks) sit on the bare paper at its foot. The browser fetches the painting only
 *  as the footer nears. It is light, so the header and bottom bar keep their light glass over it;
 *  only after a dark section, where the top of its sky lies on that dark (painted-footer.css), is
 *  that much of it marked dark (data-nav).
 *  footer: its words and links (nav/readNav.js); year: the year the page was built. */
export default function PaintedFooter({ footer, year }) {
  return (
    <footer className="painted-footer t-body-s">
      <div className="painted-footer__dark" data-nav="dark" aria-hidden="true" />
      <FooterScene className="painted-footer__scene" />
      <FooterLinks footer={footer} year={year} />
    </footer>
  );
}
