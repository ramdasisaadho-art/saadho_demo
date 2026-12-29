import { FLAMES, PAINTED_ICONS, PAINTED_SIZES } from '#components/icons/paintedIcons.js';

/* On study pages each painting is named after its file. A picked drawing moves to
   the site's icons with its entry in paintedIcons.js. */
const drawings = import.meta.glob('../assets/marks/night/*.svg', { eager: true, query: '?url', import: 'default' });
for (const [path, url] of Object.entries(drawings)) {
  const name = path.split('/').pop().replace(/\.svg$/, '');
  PAINTED_ICONS[name] = url;
}

/* The three places a section wears one: what of its content says which, and the choices, each the name
   the content would give. `original` is what the night was first drawn with: the brush's diya, the
   bar's lotus and, with no name given, the flame of the page's marks. */
const PLACES = {
  diya: {
    says: 'emblem',
    names: { brush: 'diya-brush', original: 'isht', ripples: 'diya-ripples', hands: 'diya-hands', brass: 'diya-brass', clay: 'diya-clay', hanging: 'diya-hanging' },
  },
  lotus: {
    says: 'icon',
    names: { brush: 'lotus-brush', original: 'sadhana', ripples: 'lotus-ripples', open: 'lotus-open', rosette: 'lotus-rosette', bud: 'lotus-bud', moon: 'lotus-moon' },
  },
  flame: {
    says: 'lastIcon',
    names: { brush: 'flame-brush', original: undefined, dancing: 'flame-dancing', seed: 'flame-seed', trident: 'flame-trident', wind: 'flame-wind', sunrise: 'flame-sunrise' },
  },
};

// A family may be chosen together in Ready looks, or one drawing at a time.
// The lamp's small flame keeps its own breath, as on the page's painted diya.
Object.assign(FLAMES, {
  'diya-brush': { left: '24%', top: '3%', right: '75%', bottom: '50.4%', wick: '49%' },
  'diya-reed': { left: '34%', top: '6%', right: '63%', bottom: '47%', wick: '50%' },
  'diya-wash': { left: '33%', top: '6%', right: '65%', bottom: '46%', wick: '50%' },
  'diya-dawn': { left: '61%', top: '5%', right: '84%', bottom: '44%', wick: '68%' },
});
for (const family of ['ink', 'reed', 'wash', 'dawn']) {
  for (const [place, { names }] of Object.entries(PLACES)) {
    names[family] = `${place}-${family}`;
  }
}

/** The places a section has, by the key of each in the address. */
export function placesOf(kind, content) {
  if (kind === 'prose' && content.emblem && content.quote) return ['diya'];
  if (kind === 'flow' && content.icon) return content.moments.length > 1 ? ['lotus', 'flame'] : ['flame'];
  return [];
}

/** What can be tried in a place: { names, own: the content's own, previews: each one's picture }. */
export function drawingsFor(place, content) {
  const { says, names } = PLACES[place];
  return {
    names: Object.keys(names),
    own: Object.keys(names).find((name) => names[name] === content[says]) ?? 'original',
    previews: Object.fromEntries(Object.entries(names).map(([name, drawing]) => [name, PAINTED_ICONS[drawing]])),
  };
}

// Size and frame stay independent of the hand so the same details can be compared.
const sizeKey = (kind) => kind === 'prose' ? 'diya-size' : 'marker-size';

export function drawingOptions(kind, content) {
  const size = { label: kind === 'prose' ? 'Diya size' : 'Marker size', keys: [sizeKey(kind)], names: Object.keys(PAINTED_SIZES), own: content.iconSize ?? 'full' };
  if (kind === 'prose') return [size];
  return [size, { label: 'Frame', keys: ['frame'], names: ['ring', 'bare'], own: content.noRing ? 'bare' : 'ring', labels: { ring: 'Circle', bare: 'No circle' } }];
}

/** A section's content with the drawings chosen in place of its own. groups: its menu's (choiceGroups.js) */
export function redrawn(kind, content, groups) {
  const places = placesOf(kind, content);
  if (!places.length) return content;
  const changed = places
    .map((place) => [PLACES[place], groups.find((g) => g.key === place)])
    .filter(([, group]) => group.current !== group.own)
    .map(([{ says, names }, group]) => [says, names[group.current]]);
  const scale = groups.find((g) => g.key === sizeKey(kind));
  if (scale && scale.current !== scale.own) changed.push(['iconSize', scale.current]);
  const frame = groups.find((g) => g.key === 'frame');
  if (frame && frame.current !== frame.own) changed.push(['noRing', frame.current === 'bare']);
  return changed.length ? { ...content, ...Object.fromEntries(changed) } : content;
}
