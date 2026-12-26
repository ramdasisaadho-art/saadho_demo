/**
 * One social mark, in the colour of the text round it: the brands' own logos are solid (YouTube,
 * Facebook, LinkedIn), the others are line drawings.
 * name: 'youtube' | 'instagram' | 'facebook' | 'linkedin' | 'email', and for sharing 'whatsapp' | 'x' | 'telegram'
 */
const MARKS = {
  youtube: (
    <path
      fillRule="evenodd"
      d="M4.5 5.5h15A3 3 0 0 1 22.5 8.5v7a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM10 9.2v5.6l4.8-2.8z"
    />
  ),
  linkedin: (
    <>
      <circle cx="6" cy="5.8" r="1.9" />
      <path d="M4.5 9.5h3v10h-3zM10 9.5h2.9v1.4c.5-.9 1.6-1.6 3.1-1.6 3 0 3.6 2 3.6 4.5v5.7h-3v-5c0-1.2-.1-2.7-1.7-2.7s-1.9 1.3-1.9 2.6v5.1h-3z" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </>
  ),
  facebook: <path d="M14.5 21v-8h2.6l.4-3h-3V8.2c0-.9.3-1.5 1.6-1.5H17.6V4.1c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2H9v3h2.5v8z" />,
  whatsapp: (
    <>
      <path d="M4 20.2 5.2 16.1A8.4 8.4 0 1 1 8.3 19Z" />
      <path
        d="M9.1 8.3C8.5 8.9 8.5 10 9.4 11.5 10.4 13.2 11.9 14.5 13.5 15 14.9 15.4 15.7 14.9 16 14.1L14.2 13 13.3 13.9C12 13.4 10.9 12.3 10.4 11L11.2 10.1 10.2 8.2Z"
        fill="currentColor"
        stroke="none"
      />
    </>
  ),
  x: <path d="M5 4.5 19 19.5M18.3 4.5 5.7 19.5" />,
  telegram: <path d="M3.5 11.6 20.5 4.8 17.6 19.2 11.5 14.7 8.8 17.6 8.3 13.1 16.8 7.7" />,
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 8 6 8-6" />
    </>
  ),
};

const SOLID = new Set(['youtube', 'facebook', 'linkedin']);

export function SocialIcon({ name }) {
  const mark = MARKS[name];
  const solid = SOLID.has(name);
  return (
    <svg viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'} stroke={solid ? 'none' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-mark={name}>
      {mark}
    </svg>
  );
}
