/* Two more drawings of the envelope, for comparing: one of lines, and one whose lid is of another tone. The same parts
   as BrandIcon's own, so the same movement (brand-icon.css). */
const Frame = ({ children, className }) => (
  <svg className={`brand-icon ${className}`} viewBox="0.6 0.5 22.8 22.8" fill="currentColor" aria-hidden="true">
    <g className="brand-icon__part brand-icon__envelope">{children}</g>
  </svg>
);
const Letter = () => (
  <g className="brand-icon__letter">
    <path className="brand-icon__sheet" d="M6.8 13.6H17.2V25H6.8Z" />
    <path className="brand-icon__line" d="M9 16.2H15M9 18.5H13" />
  </g>
);

export const LineEnvelope = () => (
  <Frame className="envelope-line">
    <clipPath id="envelope-line"><path d="M0-9H24V5.2H0Z" /></clipPath>
    <path className="brand-icon__lid" d="M3.4 5.6 10.9 11.8A1.8 1.8 0 0 0 13.1 11.8L20.6 5.6" />
    <g clipPath="url(#envelope-line)"><Letter /></g>
    <path d="M5.2 5.2H18.8A2.2 2.2 0 0 1 21 7.4V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4V7.4A2.2 2.2 0 0 1 5.2 5.2Z" />
  </Frame>
);

export const ToneEnvelope = () => (
  <Frame className="envelope-tone">
    <clipPath id="envelope-tone"><path d="M0-9H24V17H0Z" /></clipPath>
    <path className="brand-icon__inside" d="M5.2 5.2H18.8A2.2 2.2 0 0 1 21 7.4V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4V7.4A2.2 2.2 0 0 1 5.2 5.2Z" />
    <path className="brand-icon__lid" d="M5.2 5.2H18.8C19.6 5.2 20.4 5.6 20.8 6.4L13.3 12.4A2 2 0 0 1 10.7 12.4L3.2 6.4C3.6 5.6 4.4 5.2 5.2 5.2Z" />
    <g clipPath="url(#envelope-tone)"><Letter /></g>
    <path d="M3 6.6 10.7 12.6A2.2 2.2 0 0 0 13.3 12.6L21 6.6V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4Z" />
  </Frame>
);
