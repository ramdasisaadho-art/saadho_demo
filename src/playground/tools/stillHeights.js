/*
  A page that is shown whole stands in a frame as tall as itself; what is as tall as the window on it would grow with that frame.
  So where its stylesheets say vh, svh, lvh or dvh, they are given the height of the window the page is meant to be seen in.
*/
const HEIGHT = /(-?[\d.]+)[sld]?vh\b/g;
const done = new WeakMap();

function rewrite(rules, tall) {
  for (const { style, cssRules } of rules) {
    if (style?.cssText.includes('vh')) {
      for (const name of [...style].filter((one) => style.getPropertyValue(one).includes('vh'))) {
        style.setProperty(name, style.getPropertyValue(name).replace(HEIGHT, (_, n) => `${(n * tall) / 100}px`), style.getPropertyPriority(name));
      }
    }
    if (cssRules?.length) rewrite(cssRules, tall);
  }
}

/** tall: that window's height, px. Again as often as one likes: only what has come since is gone through. */
export function stillHeights(doc, tall) {
  for (const sheet of doc.styleSheets) {
    try {
      if (done.get(sheet) === sheet.cssRules.length) continue;
      rewrite(sheet.cssRules, tall);
      done.set(sheet, sheet.cssRules.length);
    } catch {
      // Another site's (the fonts): not ours to read
    }
  }
}
