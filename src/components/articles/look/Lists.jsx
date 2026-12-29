import { leaf } from '#components/icons/brushDrawings.js';
import './lists.css';

/** One pigment of a drawing as a mask: its colour is the page's. */
export const maskOf = (path) => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;

const LEAF = { '--leaf': maskOf(leaf.ink), '--leaf-gold': maskOf(leaf.gold) };

/* The lists in an article's text, in the designs the articles' look names (lists.css). role: with its own markers hidden, VoiceOver would no longer
   call it a list. */
export const Bullets = ({ style, ...props }) => <ul {...props} role="list" data-part="bullets" style={{ ...LEAF, ...style }} />;
export const Numbers = (props) => <ol {...props} role="list" data-part="numbers" />;
