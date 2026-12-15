/*
  Prototype: serif typeface candidates, tried with ?serif=<id> (see App.jsx).
  Stripped, with its use in App.jsx, once a typeface is chosen: then the winner goes in
  index.html's <link>, and --font-serif / --serif-axes / the roles' weights in tokens.css.
  See the whole hierarchy in a candidate with ?specimen=type&serif=<id>.

  Each candidate: its Google Fonts stylesheet (the weights and axes it really has), the
  --font-serif stack, --serif-axes (`normal`: none of Fraunces' SOFT axis; optical
  size, where a font has one, stays automatic through font-optical-sizing), and the roles'
  weights it needs (weights: { role: weight }, setting --type-<role>-weight).
*/
const gf = (spec) => `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
const FALLBACK = "'Iowan Old Style', Georgia, serif";

// The roles that speak in the light serif (300 in Fraunces: tokens.css)
const LIGHT_ROLES = ['display', 'title', 'heading', 'statement-l', 'statement-m', 'statement-s', 'statement-xs'];
// A face whose lightest weight is `w`: the light roles take it, deliberately, rather than
// the browser snapping to the nearest weight it has
const lightest = (w) => Object.fromEntries(LIGHT_ROLES.map((role) => [role, w]));

export const SERIF_CANDIDATES = {
  newsreader: {
    family: 'Newsreader',
    url: gf('Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800'),
    stack: `'Newsreader', ${FALLBACK}`,
    axes: 'normal',
    note: 'Calm editorial; the closest structural replacement for Fraunces.',
  },
  literata: {
    family: 'Literata',
    url: gf('Literata:ital,opsz,wght@0,7..72,200..900;1,7..72,200..900'),
    stack: `'Literata', ${FALLBACK}`,
    axes: 'normal',
    note: 'Bookish and soft; made for long reading.',
  },
  cormorant: {
    family: 'Cormorant Garamond',
    url: gf('Cormorant+Garamond:ital,wght@0,300..700;1,300..700'),
    stack: `'Cormorant Garamond', ${FALLBACK}`,
    axes: 'normal',
    note: 'Airy, high-contrast elegance.',
  },
  ebgaramond: {
    family: 'EB Garamond',
    url: gf('EB+Garamond:ital,wght@0,400..800;1,400..800'),
    stack: `'EB Garamond', ${FALLBACK}`,
    axes: 'normal',
    weights: lightest(400),
    note: 'Classic, scriptural warmth.',
  },
  alegreya: {
    family: 'Alegreya',
    url: gf('Alegreya:ital,wght@0,400..900;1,400..900'),
    stack: `'Alegreya', ${FALLBACK}`,
    axes: 'normal',
    weights: lightest(400),
    note: 'Calligraphic and humanist; rhymes with the brush logo.',
  },
  spectral: {
    family: 'Spectral',
    url: gf('Spectral:ital,wght@0,200;0,300;0,400;0,500;0,600;1,200;1,300;1,400;1,500;1,600'),
    stack: `'Spectral', ${FALLBACK}`,
    axes: 'normal',
    note: 'A quiet, light screen serif (static weights).',
  },
  marcellus: {
    family: 'Marcellus',
    url: gf('Marcellus'),
    stack: `'Marcellus', ${FALLBACK}`,
    axes: 'normal',
    weights: lightest(400),
    note: 'Inscriptional, a carved-stone temple feel (one weight, 400).',
  },
  merriweather: {
    family: 'Merriweather',
    url: gf('Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900'),
    stack: `'Merriweather', ${FALLBACK}`,
    axes: 'normal',
    note: 'Sturdy and open; made for reading on screens.',
  },
  playfair: {
    family: 'Playfair Display',
    url: gf('Playfair+Display:ital,wght@0,400..900;1,400..900'),
    stack: `'Playfair Display', ${FALLBACK}`,
    axes: 'normal',
    weights: lightest(400),
    note: 'High-contrast display elegance (no dot-below letters: ṛ ṣ ṃ ḥ fall back).',
  },
};

/** Prototype: apply ?serif=<id> before first paint; unknown ids do nothing. */
export function applySerifPreview(id) {
  if (!id) return;
  const c = SERIF_CANDIDATES[id];
  if (!c) {
    if (import.meta.env.DEV) console.warn(`?serif=${id}: unknown. Try ${Object.keys(SERIF_CANDIDATES).join(', ')}`);
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = c.url;
  document.head.appendChild(link);
  const root = document.documentElement.style;
  root.setProperty('--font-serif', c.stack);
  root.setProperty('--serif-axes', c.axes);
  // The hero title's own token: no SOFT axis, and optical size stays automatic
  root.setProperty('--serif-axes-display', c.axes);
  for (const [role, weight] of Object.entries(c.weights ?? {})) {
    root.setProperty(`--type-${role}-weight`, String(weight));
  }
}
