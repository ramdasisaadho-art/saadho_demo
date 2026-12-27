/** Letters: about as many as a phone shows at once. What is longer is parted, so that a time is in sight nearly wherever one reads. */
const MOST = 220;

/**
 * Where a time stands with what is said: where something new begins (piecesOf, `opens`), and where that is long, at the sentences that part
 * it most evenly.
 * Returns a Map: a sentence's number → `stays`, or `often` for every second one within what is long, which only a narrow window needs, for it
 * shows few lines at once.
 */
export function timesOf(pieces) {
  const firsts = pieces.flatMap(({ opens }, n) => (opens || n === 0 ? [n] : []));
  const times = new Map();
  firsts.forEach((first, i) => {
    const own = pieces.slice(first, firsts[i + 1] ?? pieces.length);
    // How many letters stand before each of them
    let far = 0;
    const begins = own.map(({ text }) => (far += text.length) - text.length);
    const parts = Math.ceil(far / MOST);
    for (let part = 0; part < parts; part++) {
      const at = (part * far) / parts;
      const n = first + begins.reduce((best, one, n) => (Math.abs(one - at) < Math.abs(begins[best] - at) ? n : best), 0);
      if (!times.has(n)) times.set(n, part % 2 ? 'often' : 'stays');
    }
  });
  return times;
}
