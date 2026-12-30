import { Quote } from '#components/Quote.jsx';
import './clear-voice.css';

/** Gurudev's sentence in a room of its own, with nothing beside it, and under it the old one it comes from. */
export function ClearVoice({ dana: { eyebrow, quote, sanskrit } }) {
  return (
    <div className="clear-voice">
      <div className="container clear-voice__in">
        <p className="clear-voice__label t-label">{eyebrow}</p>
        <Quote quote={quote.text} name={quote.name} size="l" align="center" marks />
        <p className="clear-voice__sanskrit t-hindi" lang="sa">{sanskrit}</p>
      </div>
    </div>
  );
}
