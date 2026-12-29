import { Quote } from '#components/Quote.jsx';
import './gold-gifts.css';

/**
 * The inner power of Dāna, down the dark side of the photograph: its name and Gurudev's words, then the four gifts, one at a time, while the stone
 * stays in sight beside them (on a phone over them).
 * children: the photograph of the stone
 */
export function GoldGifts({ words, children }) {
  return (
    <div className="dana-gold-gifts">
      <header className="dana-gold-gifts__head">
        <p className="dana-gold-gifts__mantra t-heading t-hindi" lang="sa">{words.sanskrit}</p>
        <p className="dana-gold-gifts__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="dana-gold-gifts__title t-title">{words.heading}</h2>
        <Quote className="dana-gold-gifts__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
      </header>
      <p className="dana-gold-gifts__intro t-body">{words.intro}</p>
      <ul className="dana-gold-gifts__all">
        {words.items.map((gift) => (
          <li key={gift.title} className="dana-gold-gift">
            <p className="dana-gold-gift__hindi" lang="hi">{gift.hindi}</p>
            <h3 className="t-heading">{gift.title}</h3>
            <p className="dana-gold-gift__text t-body">{gift.text}</p>
          </li>
        ))}
      </ul>
      <div className="dana-gold-gifts__landing">{children}</div>
    </div>
  );
}
