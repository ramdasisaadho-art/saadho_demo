import { useId } from 'react';
import { cx } from '#lib/cx.js';
import './signed-stroke.css';

/** One pull of the brush: how it goes, and the ink it leaves, which parts into hairs as the brush runs dry. */
const WAY = 'M5 16.5L27.1 17.3L49.3 18.1L71.4 18.8L93.6 19.2L115.7 19.5L137.9 19.4L160 19.1L182.1 18.3L204.3 17.3L226.4 15.8L248.6 14.1L270.7 12L292.9 9.6L315 7';
const INK = [
  'M5 16.5L5.2 15.8L5.9 15.2L7.2 14.6L9 14.2L11.8 13.9L18.9 13.9L25.2 14L31.4 14.1L37.7 14.3L43.9 14.4L50.1 14.7L56.4 14.9L62.6 15.1L68.8 15.3L75.1 15.4L81.3 15.6L87.5 15.7L93.8 15.8L100 16L106.2 16.1L112.5 16.3L118.7 16.5L124.9 16.7L131.2 17L137.4 17.2L143.7 17.3L149.9 17.4L156.1 17.4L162.4 17.4L168.6 17.2L174.8 17L181.1 16.8L187.3 16.5L193.5 16.2L199.8 15.9L206 15.6L212.2 15.3L218.5 15L224.7 14.6L230.9 14.3L237.2 13.9L243.4 13.5L249.7 13L255.9 12.5L262.1 11.9L268.4 11.5L274.6 11L280.8 10.6L287.1 10.1L293.3 9.5L293.3 9.6L287.1 10.4L280.8 11.3L274.6 12.1L268.4 12.9L262.1 13.7L255.9 14.3L249.7 14.9L243.4 15.5L237.2 16.1L230.9 16.7L224.7 17.3L218.5 17.8L212.2 18.3L206 18.7L199.8 19.1L193.5 19.5L187.3 19.7L181.1 20L174.8 20.2L168.6 20.4L162.4 20.6L156.1 20.9L149.9 21.1L143.7 21.4L137.4 21.7L131.2 22L124.9 22.3L118.7 22.5L112.5 22.6L106.2 22.7L100 22.7L93.8 22.7L87.5 22.6L81.3 22.4L75.1 22.3L68.8 22.1L62.6 22L56.4 21.8L50.1 21.6L43.9 21.4L37.7 21.1L31.4 20.8L25.2 20.5L18.9 20.1L11.8 19.6L9 19.1L7.2 18.5L5.9 17.9L5.2 17.2L5 16.5Z',
  'M209.6 19.5L217.1 18.9L224.7 18.2L232.2 17.5L239.7 16.9L247.2 16.3L254.8 15.7L262.3 15L269.8 14.3L277.4 13.6L284.9 12.9L292.4 12.2L299.9 11.4L307.5 10.6L315 9.8L315 9.9L307.5 10.9L299.9 11.9L292.4 12.8L284.9 13.7L277.4 14.6L269.8 15.4L262.3 16.1L254.8 16.8L247.2 17.4L239.7 18L232.2 18.6L224.7 18.9L217.1 19.3L209.6 19.6Z',
  'M253 11.6L259.8 10.8L266.6 10L273.3 9.3L280.1 8.6L286.9 7.9L293.7 7.3L300.5 6.6L307.3 5.9L307.3 6L300.5 6.9L293.7 7.8L286.9 8.6L280.1 9.4L273.3 10.1L266.6 10.8L259.8 11.3L253 11.7Z',
];

/**
 * The stroke under the name a letter ends with, longer than the site's rules (components/icons/Ornament.jsx) and in the same hand. It is drawn
 * once, the way the brush went, when `drawn` turns true.
 */
export function SignedStroke({ drawn, className }) {
  const id = `signed${useId().replace(/[^\w-]/g, '')}`;
  return (
    <svg className={cx('signed-stroke', drawn && 'is-drawn', className)} viewBox="0 0 320 30" aria-hidden="true" focusable="false">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="30">
        <path className="signed-stroke__way" d={WAY} pathLength="1" />
      </mask>
      <g mask={`url(#${id})`}>
        {INK.map((d) => <path key={d} d={d} />)}
      </g>
    </svg>
  );
}
