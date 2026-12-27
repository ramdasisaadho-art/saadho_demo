import { Chip } from '#components/Chip.jsx';
import { dayOf, langOf } from '#lib/talks/tell.js';
import { TalkTools } from './TalkTools.jsx';
import './about-plain.css';

/** What a talk is about, the page's own way: its title, its day and what one can do with it, its summary, its subjects.
    Given: README.md */
export function AboutPlain({ talk, tags, base, words, tools }) {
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
    </>
  );
}
