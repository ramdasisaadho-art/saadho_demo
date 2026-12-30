import { cx } from '#lib/cx.js';
import './glow-for.css';

/** The words of a sentence of giving (words.js, `form.sentence`) after its amount, up to its end: [' for ', '{cause}', ', for ', '{duration}'] */
const restOf = (sentence) => sentence.split('{amount}')[1].replace(/\.$/, '').split(/(\{\w+\})/).filter(Boolean);

/**
 * What the amount is for, as the rest of a sentence under it: "for Annadanam", "each month for Annadanam, for 1 year". What is underlined with
 * the brush can be pressed, and is chosen in GlowChoice.
 * open: which of the two is being chosen, 'cause' | 'duration';  onOpen(which)
 */
export function GlowFor({ words, gift, open, onOpen, still, buttons }) {
  const { summary } = gift;
  const said = {
    '{cause}': ['cause', summary.cause.within, words.form.cause.label],
    '{duration}': ['duration', words.form.duration.options[gift.months], words.form.duration.label],
  };
  return (
    <p className="glow-for t-highlight-l">
      {summary.monthly && words.form.amount.monthly}
      {restOf(words.form.sentence[gift.tab]).map((part) => {
        if (!said[part]) return part;
        const [which, text, label] = said[part];
        if (still) return <span key={part} className="glow-for__said">{text}</span>;
        return (
          <button
            key={part}
            ref={(el) => (buttons.current[which] = el)}
            type="button"
            className={cx('glow-for__one', open === which && 'is-open')}
            aria-label={`${label}: ${text}`}
            aria-expanded={open === which}
            onClick={() => onOpen(open === which ? null : which)}
          >
            {text}
          </button>
        );
      })}
    </p>
  );
}
