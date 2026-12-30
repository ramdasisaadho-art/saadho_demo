import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import './inside-power.css';

/** "Dāna transforms the one who gives": the words, which pass by the photograph that stays. words: words.dana */
export function InsidePower({ words }) {
  return (
    <div className="inside-power">
      <header className="inside-power__head">
        <p className="inside-power__eyebrow t-label">{words.eyebrow} <span className="inside-power__verse" lang="hi">{words.sanskrit}</span></p>
        <h2 className="t-title" id={headingId('power')}>{words.heading}</h2>
        <Quote className="inside-power__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        <p className="inside-power__intro t-lede">{words.intro}</p>
      </header>
      {words.items.map(({ title, hindi, text }) => (
        <div key={title} className="inside-power__one">
          <h3 className="t-heading-l">{title} <span className="inside-power__hindi" lang="hi">{hindi}</span></h3>
          <p className="inside-power__text t-body">{text}</p>
        </div>
      ))}
    </div>
  );
}
