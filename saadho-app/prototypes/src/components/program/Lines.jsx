import './lines.css';

/**
 * A short text that may be set over a few lines: a string, drawn as it is, or a list of lines,
 * each a string or { text, strong: true }, each on its own and a strong one in bold. Goes
 * inside the paragraph that gives it its voice (a section's opening, a list's closing words).
 */
export function Lines({ value }) {
  if (!Array.isArray(value)) return value;
  return value.map((line, i) => (
    <span key={i} className="lines__line">
      {line.strong ? <strong>{line.text}</strong> : line}
    </span>
  ));
}
