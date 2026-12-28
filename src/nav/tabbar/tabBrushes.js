// WebKit loses the gradient fills of strokes referenced in an external SVG.
// Keep the artwork cacheable but resolve the strokes and their paint in the
// same document. Every icon, including the playground's bars, shares one copy.
let loading;

async function install() {
  const response = await fetch('/tab-brushes.svg');
  if (!response.ok) throw new Error(`Could not load the tab bar artwork (${response.status})`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
  if (svg.localName !== 'svg') throw new Error('Invalid tab bar artwork');
  svg.style.position = 'absolute';
  document.body.append(svg);
}

/** Fetches them, once for a page. Returns when they are there (or can't be had). */
export function loadTabBrushes() {
  loading ??= install().catch((error) => {
    loading = undefined;
    console.error(error);
  });
  return loading;
}
