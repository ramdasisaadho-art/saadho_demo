import { Says } from '../tools/shared/article-end/Ending.jsx';
import { Light, LitEnding } from './LitEnding.jsx';
import './lamp-end.css';

/** A small light is lit in the paper and stays, very faint; the blessing and the name come in it, in the middle. */
export const LampEnd = ({ signed, ...given }) => (
  <LitEnding {...given} className="lamp-end">
    <Light className="lamp-end__halo" />
    <Light className="lamp-end__flame" />
    {signed?.blessing && <Says at={1100} as="t-title" className="lamp-end__blessing">{signed.blessing}</Says>}
    {signed?.name && <Says at={2200} as="t-heading" className="lamp-end__name">{signed.name}</Says>}
  </LitEnding>
);
