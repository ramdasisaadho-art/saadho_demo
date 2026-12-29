import { Bullets as Own, maskOf } from '#components/articles/look/Lists.jsx';
import { bullets } from '../../icons/questionMarks.js';
import './lists.css';

const SEED = { '--seed': maskOf(bullets.seed.ink), '--seed-gold': maskOf(bullets.seed.gold) };

/** The site's list (articles/look/Lists.jsx), with the drawings of the marks that are only being tried. */
export const Bullets = (props) => <Own {...props} style={SEED} />;
