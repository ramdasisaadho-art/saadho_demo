import { Says } from '#components/articles/look/Ending.jsx';
import { Light, LitEnding } from '#components/articles/look/LitEnding.jsx';
import './lamp-end.css';

/** A small light is lit in the paper and stays, very faint; the blessing and the name come in it, in the middle. */
export const LampEnd = ({ signed, ...given }) => (
  <LitEnding {...given} className="lamp-end">
    {signed && <Light className="lamp-end__halo" />}
    {signed && <Light className="lamp-end__flame" />}
    {signed?.blessing && <Says at={700} as="t-title" className="lamp-end__blessing">{signed.blessing}</Says>}
    {signed?.name && <Says at={1400} as="t-heading" className="lamp-end__name">{signed.name}</Says>}
  </LitEnding>
);
