import { Fragment } from 'react';
import { cx } from '#lib/cx.js';
import './words.css';

const TAGS = { paragraph: 'p', heading: 'p', list: 'ul', steps: 'ol', listItem: 'li', blockquote: 'blockquote', strong: 'strong', emphasis: 'em', delete: 's', inlineCode: 'code', code: 'pre' };

/** An address in plain words is a link too; a full stop after it isn't its own. */
const ADDRESS = /(https?:\/\/[^\s<>"“”]+[^\s<>"“”.,;:!?)\]'’])/;
const plain = (text) => text.split(ADDRESS).map((part, i) => (i % 2 ? <Away key={i} to={part}>{part.replace(/^https?:\/\/(www\.)?/, '')}</Away> : part));

/** Opens beside the board, which stays where it is. */
export const Away = ({ to, className = 'playground__link', children }) => <a className={className} href={to} target="_blank" rel="noreferrer">{children}</a>;

/** Words in Markdown, as the server read them (server/tree.js). */
export const Marked = ({ tree }) => tree.map((node, i) => {
  if (typeof node === 'string') return <Fragment key={i}>{plain(node)}</Fragment>;
  if (node.is === 'break') return <br key={i} />;
  if (node.is === 'link') return <Away key={i} to={node.to}>{node.inside.join('')}</Away>;
  const Tag = TAGS[node.is];
  return <Tag key={i}>{node.is === 'inlineCode' || node.is === 'code' ? node.inside : <Marked tree={node.inside} />}</Tag>;
});

export const Words = ({ tree, className }) => (tree.length ? <div className={cx('words', className)}><Marked tree={tree} /></div> : null);

/** Words shown to the letter, line for line. */
export const AsWritten = ({ words }) => <p className="words words--written">{plain(words)}</p>;
