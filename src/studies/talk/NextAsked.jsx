import { FullTalk } from '#components/talks/next/FullTalk.jsx';
import { NextRows } from '#components/talks/next/NextRows.jsx';
import { AskedVoice } from './AskedVoice.jsx';
import './next-asked.css';

/**
 * What comes after a talk, as questions that others answer. Given: components/talks/next/README.md, and
 * asked: [{ talk, question }] (askedAfter.js); where there is none, the page's own rows
 */
export function NextAsked({ asked, ...page }) {
  const { fullTalk, words, base } = page;
  if (!asked.length) return <NextRows {...page} />;
  return (
    <section className="next-asked" aria-labelledby="next">
      <h2 className="next-asked__name t-label" id="next">{words.next.asked}</h2>
      <AskedVoice asked={asked.map((one) => ({ ...one, href: `${base}/${one.talk.id}` }))} />
      <FullTalk className="next-asked__full" fullTalk={fullTalk} words={words} />
    </section>
  );
}
