import { use, useLayoutEffect, useRef } from 'react';
// What stands before and after it is the page's own HTML; these bring its styles
import '#sections/People/PeopleRow.jsx';
import '#sections/Ways/WaysBoard.jsx';

/** How much of what comes before is seen at first, of the window's height: a little, so that a small picture shows the section. */
const BEFORE = 0.12;

let asked;
/** The parts of /seva before and after the section, as they stand there: { before, after }, HTML. They are only to be seen: nothing in them answers a press. */
const beside = () => (asked ??= read());

async function read() {
  const got = await fetch('/seva?studies=0');
  if (!got.ok) throw new Error(`/seva: ${got.status}`);
  const part = new DOMParser().parseFromString(await got.text(), 'text/html').querySelector('#sadhana').closest('.page-part');
  return { before: part.previousElementSibling.innerHTML, after: part.nextElementSibling.innerHTML };
}

/** The section where it stands on the page, between its neighbours; one can go up from it, and come to it again. */
export function InPlace({ children }) {
  const { before, after } = use(beside());
  const own = useRef(null);
  useLayoutEffect(() => {
    if (window.scrollY > 0) return undefined;
    // An idea is fetched, and has no height until it is there
    const seen = new ResizeObserver(([{ contentRect }]) => {
      if (!contentRect.height) return;
      seen.disconnect();
      window.scrollTo({ top: own.current.getBoundingClientRect().top - window.innerHeight * BEFORE, behavior: 'instant' });
    });
    seen.observe(own.current);
    return () => seen.disconnect();
  }, []);
  return (
    <>
      <div className="page-part" dangerouslySetInnerHTML={{ __html: before }} />
      <div className="page-part" ref={own}>{children}</div>
      <div className="page-part" dangerouslySetInnerHTML={{ __html: after }} />
    </>
  );
}
