import { Chip } from '#components/Chip.jsx';
import { TalkTools } from '#components/talks/about/TalkTools.jsx';
import { dayOf, langOf } from '#lib/talks/tell.js';
import { ReadDoor } from './ReadDoor.jsx';
import './about-plain.css';

/** One thing under another: its title, its day and what one can do with it, its summary, its subjects, and a small window on the
    valley, which opens to read what is said. The page's own before the book. Given: components/talks/about/README.md */
export function AboutPlain({ talk, tags, base, words, tools, read }) {
  return (
    <>
      <h1 className="about-plain__title t-title-s" data-yields lang={langOf(talk.title)}>{talk.title}</h1>
      {talk.subtitle && <p className="about-plain__subtitle" data-yields lang={langOf(talk.subtitle)}>{talk.subtitle}</p>}
      <div className="about-plain__meta t-meta">
        <p data-yields>
          {dayOf(talk.published)} · {words.card[talk.language]}
        </p>
        <TalkTools {...tools} />
      </div>
      {talk.summary && <p className="about-plain__summary" data-yields lang={langOf(talk.summary)}>{talk.summary}</p>}
      <div className="about-plain__tags" data-yields>
        {tags.map(({ key, name }) => (
          <Chip key={key} href={`${base}/on/${key}`}>{name}</Chip>
        ))}
      </div>
      {read && <div className="about-plain__door">{read(ReadDoor)}</div>}
    </>
  );
}
