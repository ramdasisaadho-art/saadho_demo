// Compares two captures, state by state.
//
//   node checks/looks/compare.mjs <nameA> <nameB> [--only <substring>] [--threshold 0..1]
//
// Prints one line per state that differs, then a summary. Exit 1 if anything differs.
// Writes checks/.shots/report.html (before / after / diff) for the failures only.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const SHOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.shots');
const argv = process.argv.slice(2);
const opt = (n) => (argv.includes(`--${n}`) ? argv[argv.indexOf(`--${n}`) + 1] : undefined);
const [A, B] = argv.filter((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'));
if (!A || !B) {
  console.error('usage: node checks/looks/compare.mjs <nameA> <nameB> [--only <substring>] [--threshold 0..1]');
  process.exit(2);
}
const only = opt('only');
// pixelmatch's own tolerance for colour (0..1). 0.1 ignores one-step differences in the soft edges of
// masks and gradients that the browser draws with a little noise; --threshold 0 counts every change.
const threshold = Number(opt('threshold') ?? 0.1);

const load = (n) => {
  const f = path.join(SHOTS, n, 'facts.json');
  if (!existsSync(f)) { console.error(`no capture named ${n} (${f})`); process.exit(2); }
  return JSON.parse(readFileSync(f, 'utf8'));
};
const fa = load(A), fb = load(B);
const keys = [...new Set([...Object.keys(fa), ...Object.keys(fb)])].filter((k) => !only || new RegExp(only).test(k)).sort();

// Pad to a common size (padding is a colour that never occurs, so a size change always shows)
function pad(png, w, h) {
  if (png.width === w && png.height === h) return png;
  const out = new PNG({ width: w, height: h });
  for (let i = 0; i < out.data.length; i += 4) out.data.set([255, 0, 255, 255], i);
  PNG.bitblt(png, out, 0, 0, png.width, png.height, 0, 0);
  return out;
}
const sameList = (x = [], y = []) => JSON.stringify(x) === JSON.stringify(y);
function textDiff(a = '', b = '') {
  if (a === b) return null;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const cut = (s) => JSON.stringify(s.slice(Math.max(0, i - 15), i + 40));
  return `text differs at char ${i}: ${cut(a)} → ${cut(b)}`;
}

const diffDir = path.join(SHOTS, `diff-${A}-vs-${B}`);
rmSync(diffDir, { recursive: true, force: true });
mkdirSync(diffDir, { recursive: true });

const failures = [];
let same = 0;
for (const k of keys) {
  const a = fa[k], b = fb[k];
  const notes = [];
  let pct = 0, sizeNote = '', diffFile = null;
  if (!a || !b) notes.push(`only in ${a ? A : B}`);
  else if (!a.file || !b.file) notes.push(`not captured in ${!a.file ? A : B}: ${(a.captureError || b.captureError)}`);
  else {
    const pa = PNG.sync.read(readFileSync(path.join(SHOTS, A, a.file)));
    const pb = PNG.sync.read(readFileSync(path.join(SHOTS, B, b.file)));
    const w = Math.max(pa.width, pb.width), h = Math.max(pa.height, pb.height);
    const diff = new PNG({ width: w, height: h });
    const n = pixelmatch(pad(pa, w, h).data, pad(pb, w, h).data, diff.data, w, h, { threshold, includeAA: true });
    pct = (n / (w * h)) * 100;
    if (pa.width !== pb.width || pa.height !== pb.height) {
      sizeNote = `${pa.width}x${pa.height} → ${pb.width}x${pb.height} (${pb.height - pa.height >= 0 ? '+' : ''}${pb.height - pa.height}px tall)`;
      notes.push('size ' + sizeNote);
    }
    if (n) {
      diffFile = `${k}.png`;
      writeFileSync(path.join(diffDir, diffFile), PNG.sync.write(diff));
      notes.unshift(`${pct.toFixed(3)}% of pixels`);
    }
    const t = textDiff(a.text, b.text);
    if (t) notes.push(t);
    for (const kind of ['console', 'page', 'failed']) {
      if (!sameList(a.errors?.[kind], b.errors?.[kind])) notes.push(`${kind} errors differ: ${JSON.stringify(a.errors?.[kind])} → ${JSON.stringify(b.errors?.[kind])}`);
    }
  }
  if (notes.length) {
    failures.push({ k, a, b, notes, pct, diffFile });
    console.log(`DIFF ${k.padEnd(52)} ${notes.join(' · ')}`);
  } else same++;
}

console.log(`\n${keys.length} states: ${same} identical, ${failures.length} differ`);

// ───────── report.html: failures only ─────────
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cell = (dir, f, label) => (f ? `<figure><figcaption>${label}</figcaption><a href="${dir}/${f}"><img loading="lazy" src="${dir}/${f}"></a></figure>` : `<figure><figcaption>${label}: none</figcaption></figure>`);
const html = `<!doctype html><meta charset="utf-8"><title>Looks: ${esc(A)} vs ${esc(B)}</title>
<style>body{font:14px system-ui;margin:20px;background:#eee}h1{font-size:18px}section{background:#fff;margin:0 0 24px;padding:12px;border-radius:6px}
h2{font-size:14px;margin:0 0 4px}p{margin:2px 0 8px;color:#555}.row{display:flex;gap:8px;align-items:flex-start;overflow-x:auto}
figure{margin:0;flex:0 0 auto;max-width:33%}figcaption{font-weight:600;margin-bottom:4px}img{max-width:100%;display:block;border:1px solid #ccc;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px}</style>
<h1>${esc(A)} (before) vs ${esc(B)} (after): ${failures.length} of ${keys.length} differ</h1>
${failures.map((f) => `<section id="${esc(f.k)}"><h2>${esc(f.k)}</h2><p>${esc(f.notes.join(' · '))}</p><div class="row">
${cell(A, f.a?.file, 'before ' + A)}${cell(B, f.b?.file, 'after ' + B)}${cell(path.basename(diffDir), f.diffFile, 'diff')}</div></section>`).join('\n')}`;
writeFileSync(path.join(SHOTS, 'report.html'), html);
if (failures.length) console.log(`report: checks/.shots/report.html`);
process.exit(failures.length ? 1 : 0);
