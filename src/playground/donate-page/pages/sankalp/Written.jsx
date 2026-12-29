import { Fragment } from 'react';
import './sankalp-written.css';

/**
 * Words written into their place, one after another from the left: gold at first, then in the colour round them (sankalp-written.css). It is played as
 * they come, so whoever changes them gives them a `key`. Reduced motion: they come by light.
 */
export const Written = ({ text }) =>
  text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="sankalp-written" style={{ '--nth': i }}>{word}</span>
    </Fragment>
  ));
