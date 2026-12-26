import { cx } from '#lib/cx.js';
import './brand-icon.css';

/* The brands' own marks, in the colour round them: each brand's true shape, solid but for Instagram's, which is lines. The
   one place they are drawn, for the footer and for sharing. Each box is cut so that, set to one width, they all
   look one size. What can move by itself is a part of its own (brand-icon.css). The envelope is nobody's brand,
   but stands among them. */
const MARKS = {
  whatsapp: [
    '-0.09 -0.09 32.18 32.18',
    <>
      <path
        fillRule="evenodd"
        d="M16 30C23.732 30 30 23.732 30 16C30 8.268 23.732 2 16 2C8.268 2 2 8.268 2 16C2 18.511 2.661 20.867 3.818 22.905L2 30L9.315 28.304C11.301 29.385 13.579 30 16 30ZM16 27.846C22.543 27.846 27.846 22.543 27.846 16C27.846 9.458 22.543 4.154 16 4.154C9.458 4.154 4.154 9.458 4.154 16C4.154 18.526 4.945 20.868 6.292 22.79L5.231 26.769L9.28 25.757C11.189 27.075 13.505 27.846 16 27.846Z"
      />
      <path
        className="brand-icon__handset"
        d="M12.5 9.5C12.167 8.831 11.657 8.891 11.141 8.891C10.219 8.891 8.781 9.995 8.781 12.05C8.781 13.734 9.523 15.578 12.024 18.336C14.438 20.998 17.609 22.375 20.242 22.328C22.875 22.281 23.417 20.015 23.417 19.25C23.417 18.911 23.206 18.742 23.061 18.696C22.164 18.265 20.509 17.463 20.133 17.312C19.756 17.162 19.56 17.366 19.438 17.477C19.096 17.802 18.419 18.761 18.188 18.977C17.956 19.192 17.61 19.083 17.467 19.002C16.937 18.789 15.503 18.151 14.36 17.043C12.945 15.672 12.862 15.2 12.596 14.78C12.383 14.444 12.539 14.238 12.617 14.148C12.922 13.797 13.343 13.254 13.531 12.984C13.72 12.715 13.57 12.305 13.48 12.05C13.094 10.953 12.766 10.035 12.5 9.5Z"
      />
    </>,
  ],
  facebook: [
    '-0.56 1.43 25.31 25.31',
    <path
      key="f"
      className="brand-icon__f"
      d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v7.98Z"
    />,
  ],
  x: [
    '-4.76 -4.76 33.52 33.52',
    <>
      <path fillRule="evenodd" d="M7.251 0H.258L16.749 24h6.993ZM3.076 1.56h3.182L20.906 22.511h-3.182Z" />
      <path className="brand-icon__arm" d="M22.977 0h-2.072L13.014 9.174l.92 1.338Z" />
      <path className="brand-icon__arm brand-icon__arm--low" d="M9.726 12.993.258 24H2.33l8.316-9.668Z" />
    </>,
  ],
  telegram: [
    '3.51 5.11 15.08 15.08',
    <path
      key="plane"
      className="brand-icon__plane"
      d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z"
    />,
  ],
  email: [
    '0.41 0.41 23.18 23.18',
    <g key="envelope" className="brand-icon__envelope">
      <path d="M3 7.7 11 13.6a1.7 1.7 0 0 0 2 0L21 7.7V16.4a2.1 2.1 0 0 1-2.1 2.1H5.1A2.1 2.1 0 0 1 3 16.4Z" />
      <path className="brand-icon__flap" d="M3.5 6.1C3.9 5.7 4.5 5.5 5.1 5.5H18.9C19.5 5.5 20.1 5.7 20.5 6.1L12.5 12a.85.85 0 0 1-1 0Z" />
    </g>,
  ],
  youtube: [
    '0 0 24 24',
    <path
      key="screen"
      fillRule="evenodd"
      d="M4.5 5.5h15A3 3 0 0 1 22.5 8.5v7a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM10 9.2v5.6l4.8-2.8z"
    />,
  ],
  linkedin: [
    '0 0 24 24',
    <>
      <circle cx="6" cy="5.8" r="1.9" />
      <path d="M4.5 9.5h3v10h-3zM10 9.5h2.9v1.4c.5-.9 1.6-1.6 3.1-1.6 3 0 3.6 2 3.6 4.5v5.7h-3v-5c0-1.2-.1-2.7-1.7-2.7s-1.9 1.3-1.9 2.6v5.1h-3z" />
    </>,
  ],
  instagram: [
    '0 0 24 24',
    <g key="camera" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </g>,
  ],
};

/** The names of all the marks. */
export const BRAND_NAMES = Object.keys(MARKS);

/** name: one of MARKS. Its size is the parent's to set (--brand, 24px without). A link with data-greets moves it. */
export function BrandIcon({ name, className }) {
  const [box, mark] = MARKS[name];
  return (
    <svg className={cx('brand-icon', className)} viewBox={box} fill="currentColor" aria-hidden="true" focusable="false" data-mark={name}>
      {mark}
    </svg>
  );
}
