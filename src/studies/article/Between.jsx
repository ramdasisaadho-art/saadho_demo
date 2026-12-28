import { Ornament } from '#components/icons/Ornament.jsx';
import './between-row.css';

/*
  What may stand between two parts of an article's text, all of it the brush's own (components/icons/ornaments.js). Its room and where it
  lies: components/articles/look/between.css. What each is given: BetweenPlace.jsx beside that.
*/

/** Several, put down one after another. names: the ornaments, from the left */
const Row = ({ names, drawn, className }) => (
  <span className={`article-between__row ${className}`}>
    {names.map((name, i) => (
      <span key={i} style={{ '--nth': i }}><Ornament name={name} drawn={drawn} /></span>
    ))}
  </span>
);

export const BetweenStroke = ({ drawn }) => <Ornament name="rule-m" drawn={drawn} />;

export const BetweenTouches = ({ drawn }) => <Row names={['dot', 'dot', 'dot']} drawn={drawn} className="article-between__touches" />;

export const BetweenHorizon = ({ drawn }) => <Ornament name="rule-l" stretch drawn={drawn} className="article-between__horizon" />;

export const BetweenBeads = ({ drawn, nth }) => <Row names={Array(nth).fill('bead')} drawn={drawn} className="article-between__beads" />;

export const BetweenLamp = ({ drawn, isSmall }) => <Row names={isSmall ? ['flame'] : ['rule-left', 'flame', 'rule-right']} drawn={drawn} className="article-between__lamp" />;
