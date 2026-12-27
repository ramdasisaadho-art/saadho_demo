import { parse } from 'node-html-parser';

// A single SVG shared across pages. Prepare the brushwork at build time so the
// navigation can move each stroke without copying the art into every page.
const drawings = import.meta.glob('/assets/icons/tabbar/**/{home,sun,lotus,palms,menu-logo-waves}.svg', {
  query: '?raw', import: 'default', eager: true,
});

function separate(file, source, shapes) {
  const [name, tone = 'umber'] = file.slice(0, -4).split('/tabbar/')[1].split('/').reverse();
  const [defs, brush] = parse(source).querySelector('svg').children;
  const paints = defs.children.filter((child) => child.rawTagName === 'linearGradient');
  // The main path and its loose bristles use the same gradient. The remaining
  // paths are fine grain painted across the whole drawing.
  const strokes = paints.map(({ id }, i) => {
    const paths = brush.children.filter((path) => path.getAttribute('fill') === `url(#${id})`);
    for (const path of paths) {
      path.removeAttribute('fill');
      path.remove();
    }
    // All three paints share one outline. Cut the grain to that stroke so
    // the texture travels with the ink as the hands and petals move.
    const shape = `${name}-${i}`;
    if (!shapes.has(shape)) {
      shapes.set(shape, `<g id="ink-${shape}">${paths.join('')}</g>
        <clipPath id="cut-${shape}"><path d="${paths[0].getAttribute('d')}"/></clipPath>`);
    }
    return `<g id="${tone}-${shape}">
      <use href="#ink-${shape}" fill="url(#${id})"/>
      <use href="#${tone}-${name}-grain" clip-path="url(#cut-${shape})"/>
    </g>`;
  });
  return `${defs.innerHTML}<g id="${tone}-${name}-grain">${brush.innerHTML}</g>${strokes.join('')}`;
}

export function GET() {
  const shapes = new Map();
  const marks = Object.entries(drawings).map(([file, source]) => separate(file, source, shapes));
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" focusable="false"><defs>${[...shapes.values(), ...marks].join('')}</defs></svg>`, {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
}
