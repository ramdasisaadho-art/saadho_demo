import { use, useLayoutEffect, useRef } from 'react';
import { AmongHero } from '#sections/AmongHero/AmongHero.jsx';
// What comes after is the page's own, as HTML; its styles have to be here before
import '#sections/People/PeopleRow.jsx';
import { HERO } from './section.js';
import './in-place.css';

/** How much of what comes before is seen at first, of the window's height. */
const BEFORE = 0.4;

let asked;
/** The site's own page: { now: this part as it stands there, after: the part that follows }, HTML. */
const onPage = () => (asked ??= read());

async function read() {
  const got = await fetch('/seva?studies=0');
  if (!got.ok) throw new Error(`/seva: ${got.status}`);
  const why = new DOMParser().parseFromString(await got.text(), 'text/html').querySelector('.among-hero-why');
  return { now: why.parentElement.outerHTML, after: why.closest('.page-part').nextElementSibling.innerHTML };
}

/**
 * An idea where it stands on the page, as one comes to it: over it the page's own opening, which steps back to the wall, and after it the six people.
 * Without children it is the opening with its own part under it, as on the site.
 */
export function InPlace({ children }) {
  const { after } = use(onPage());
  const own = useRef(null);
  useLayoutEffect(() => {
    if (window.scrollY !== 0) return;
    const part = own.current ?? document.querySelector('.among-hero-why');
    window.scrollTo({ top: part.getBoundingClientRect().top - window.innerHeight * BEFORE, behavior: 'instant' });
  }, []);
  return (
    <>
      <div className={children ? 'page-part why-in-place' : 'page-part'}>
        <AmongHero {...HERO} />
        {children && <div ref={own}>{children}</div>}
      </div>
      <div className="page-part" dangerouslySetInnerHTML={{ __html: after }} />
    </>
  );
}

/** The part as it is on the site, by itself. */
export function NowAlone() {
  return <div className="among-hero" dangerouslySetInnerHTML={{ __html: use(onPage()).now }} />;
}
