import { useId } from 'react';
import { MARKS } from '#components/icons/BrandIcon.jsx';
import '#components/icons/brand-sign.css';
import './lamp-sign.css';

/* Three have more in them than is seen at rest, so they are drawn here with it: a letter, a triangle that can move, and the tick that says it is copied (data-done) */
const FULLER = {
  // Closed, the lid lies in the pocket's neck, and what is seen between the two is the back
  email: (id) => (
    <g className="lamp-icon__envelope">
      <clipPath id={id}><path d="M0-9H24V17H0Z" /></clipPath>
      <path className="lamp-icon__inside" d="M4.2 5.2H19.8A1.2 1.2 0 0 1 21 6.4V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4V6.4A1.2 1.2 0 0 1 4.2 5.2Z" />
      <path className="lamp-icon__lid" d="M3.6 5.2H20.4C20.6 5.5 20.5 5.9 20.3 6.1L13.1 11.8A1.8 1.8 0 0 1 10.9 11.8L3.7 6.1C3.5 5.9 3.4 5.5 3.6 5.2Z" />
      <g clipPath={`url(#${id})`}>
        <g className="lamp-icon__letter">
          <path className="lamp-icon__sheet" d="M6.8 14.9H17.2V27H6.8Z" />
          <path className="lamp-icon__line" d="M9 17.5H15M9 19.8H13" />
        </g>
      </g>
      <path d="M3 7.9 10.7 13.7A2.2 2.2 0 0 0 13.3 13.7L21 7.9V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4Z" />
    </g>
  ),
  youtube: (id) => (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <path fill="#fff" d="M0 0H24V24H0Z" />
        <path className="lamp-icon__play" fill="#000" d="M10 9.2v5.6l4.8-2.8z" />
        {/* The screen's edge stays whole as it plays past it */}
        <path fill="#fff" fillRule="evenodd" d="M0 0H24V24H0ZM3.1 7H20.9V17H3.1Z" />
      </mask>
      <path mask={`url(#${id})`} d="M4.5 5.5h15A3 3 0 0 1 22.5 8.5v7a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z" />
    </>
  ),
  link: () => (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path className="lamp-icon__half" d="M8.4 11.8C9.6 13 11.6 13 12.9 11.8L15.7 9C16.9 7.7 16.9 5.7 15.6 4.5 14.4 3.3 12.4 3.3 11.2 4.5L10 5.7" />
      <path className="lamp-icon__half lamp-icon__half--low" d="M11.6 8.2C10.4 7 8.4 7 7.1 8.2L4.3 11C3.1 12.3 3.1 14.3 4.4 15.5 5.6 16.7 7.6 16.7 8.8 15.5L10 14.3" />
      <path className="lamp-icon__tick" d="M4 10.8Q6.2 12.8 7.9 15.4 11.2 9.2 16.2 4.8" />
    </g>
  ),
};

function LampIcon({ name }) {
  const id = `lamp${useId().replace(/\W/g, '')}`;
  const [box, shape] = MARKS[name];
  return (
    <svg className="brand-icon lamp-icon" viewBox={box} fill="currentColor" aria-hidden="true" data-mark={name}>
      {FULLER[name]?.(id) ?? shape}
    </svg>
  );
}

/** What the site had before its signs were written again (BrandSign.jsx): the same lamp, and on it each mark makes one small movement of its own. */
export const LampSign = ({ name, ground = 'ring' }) => (
  <span className={`brand-sign brand-sign--${ground}`}>
    <span className="brand-sign__drop" />
    <LampIcon name={name} />
  </span>
);
