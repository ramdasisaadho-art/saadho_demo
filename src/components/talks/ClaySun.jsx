import { useId } from 'react';
import { OpenCircle } from './OpenCircle.jsx';
import './clay-sun.css';

/** The gold bead that tells the time, at 78 17 of a square of 100. */
export const bead = (
  <>
    <path fill="var(--pigment-gold)" d="M72.6 17.6C72 10.2 82.4 9.7 83.2 16.3C84.1 23.6 73.5 24.7 72.6 17.6Z" />
    <path fill="var(--sign-lit)" opacity=".72" d="M73 16C74 11 80 10 82.4 14.3Q77.8 11.6 73 16Z" />
  </>
);

const rim = {
  bead,
  strokes: (
    <>
      <path d="M66 10C40 4 18 16 10 39C4 63 22 91 49 92Q78 92 91 63C80 102 24 107 8 66C-6 30 31 -6 66 10Z" />
      <path fill="var(--lamp)" d="M21 19Q42 0 67 11Q42 6 21 19ZM87 26Q100 47 90 68Q96 50 87 26Z" />
    </>
  ),
};

/** The clay, as a thumb would press it. */
const PRINT = 'M49 14C66 12 85 28 86 48C87 67 71 86 50 86C29 87 14 70 14 51Q14 36 24 25L22 29Q32 15 49 14Z';

/** What moves, or fades, by itself. */
const Layer = ({ name, ...drawing }) => <svg className={`clay-sun__${name}`} viewBox="0 0 100 100" focusable="false" {...drawing} />;

/** A straight cut across what is in it. It turns, and what is in it is turned back by as much, so that only the cut is seen to move. */
const Cut = ({ side, children }) => (
  <span className={`clay-sun__cut clay-sun__cut--${side}`}>
    <span className="clay-sun__upright">{children}</span>
  </span>
);

/** The theater's play button: a sun of clay in OpenCircle's rim, which alone follows the time. Two sloping cuts across the cream brush marks make
 * a single play sign. They lift as the marks part, even if a press is reversed.
 *
 * Each thing that moves is a layer here too, and for the same reason (OpenCircle.jsx): it goes on evenly while YouTube's player comes. */
export function ClaySun({ mode, ...progress }) {
  const id = useId();
  const paint = (name) => `url(#${id}-${name})`;
  return (
    <OpenCircle {...progress} mode={mode} drawn={rim}>
      <span className="clay-sun" data-mode={mode}>
        <Layer name="clay">
          <defs>
            <linearGradient id={`${id}-clay`} x2=".5" y2="1">
              <stop stopColor="var(--pigment-sindoor)" />
              <stop offset=".46" stopColor="var(--clay-500)" />
              <stop offset="1" stopColor="var(--clay-sun-shadow)" />
            </linearGradient>
            <clipPath id={`${id}-disc`} clipPathUnits="objectBoundingBox">
              <path transform="scale(.01)" d={PRINT} />
            </clipPath>
          </defs>
          <path d={PRINT} fill={paint('clay')} />
        </Layer>

        <span style={{ clipPath: paint('disc') }}>
          <Layer name="dawn">
            <defs>
              <radialGradient id={`${id}-dawn`}>
                <stop stopColor="var(--pigment-gold)" stopOpacity=".72" />
                <stop offset=".54" stopColor="var(--pigment-sindoor)" stopOpacity=".6" />
                <stop offset="1" stopColor="var(--pigment-sindoor)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="44" cy="89" r="48" fill={paint('dawn')} />
          </Layer>
          <Layer name="shade" fill="var(--bark)">
            <path opacity=".22" d="M19 56Q27 81 54 81Q76 78 85 55C81 93 25 97 19 56Z" />
          </Layer>
          <Layer name="rim" fill="var(--pigment-gold)">
            <path d="M21 40Q28 17 54 17Q31 20 21 40ZM18 48Q19 32 36 21Q22 31 18 48Z" />
            <path fill="var(--paper-dawn)" opacity=".8" d="M29 28Q39 18 52 17Q40 19 29 28Z" />
          </Layer>
        </span>

        <span className="clay-sun__mark">
          <Cut side="top">
            <Cut side="bottom">
              <Layer name="left">
                <path d="M37 31Q41 29 45.5 31L45.7 57 45.2 54 45.5 69Q41 71 37 69Q35.5 50 37 31Z" />
              </Layer>
              <Layer name="right">
                <path d="M54.5 31Q59 29 63 31Q64.5 48 63 69Q59 71 54.5 69L54 43 54.7 46Z" />
              </Layer>
            </Cut>
          </Cut>
          <Layer name="grain">
            <path d="M35 38L35 60Q32 49 35 38ZM43 69L56 62L52 65Z" />
          </Layer>
        </span>
      </span>
    </OpenCircle>
  );
}
