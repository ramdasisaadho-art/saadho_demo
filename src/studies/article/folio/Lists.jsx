import { bullets } from '../../icons/questionMarks.js';
import './lists.css';

// The same two brush drawings as the questions. Ink and gold follow the page's palette.
const mask = (path) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
const marks = {
  '--leaf': mask(bullets.leaf.ink),
  '--leaf-gold': mask(bullets.leaf.gold),
  '--seed': mask(bullets.seed.ink),
  '--seed-gold': mask(bullets.seed.gold),
};

/** Keep the Markdown's list and starting number. A list stays a list for VoiceOver
 * even when the painted designs hide its native markers. */
export const Bullets = (props) => <ul {...props} role="list" data-part="bullets" style={marks} />;
export const Numbers = (props) => <ol {...props} role="list" data-part="numbers" />;
