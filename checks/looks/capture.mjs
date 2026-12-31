// Records every state in states.mjs as a PNG, plus facts.json (sizes, visible text, errors).
//
//   node checks/looks/capture.mjs --style old|new --base <url> --out <name> [--only <substring>] [--workers 6]
//
//   --style old   hash addresses:   <base>/?now=...&user=0#/programs/mahashivratri
//   --style new   plain addresses:  <base>/programs/mahashivratri?now=...&user=0
import { chromium } from 'playwright';
import { mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATES, PAGES, BASE_QUERY } from './states.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(HERE, '..', '.shots');
const VIEW_HEIGHT = 900;

// ───────────── arguments ─────────────
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]?.startsWith('--') || all[i + 1] === undefined ? true : all[i + 1]]] : acc), []),
);
const { style, base, out, only } = args;
const workers = Math.min(Number(args.workers) || 6, 6);
const passes = Number(args.passes) || 2;
if (!['old', 'new'].includes(style) || typeof base !== 'string' || typeof out !== 'string') {
  console.error('usage: node checks/looks/capture.mjs --style old|new --base <url> --out <name> [--only <substring>]');
  process.exit(2);
}

export function addressOf(page, query) {
  const qs = new URLSearchParams({ ...BASE_QUERY, ...query }).toString(); // encodes the + of +05:30
  const root = base.replace(/\/$/, '');
  const route = PAGES[page].route;
  return style === 'old' ? `${root}/?${qs}#/${route}` : `${root}/${route}?${qs}`;
}

// ───────────── what to do, grouped into jobs (one loaded page each) ─────────────
const keyOf = (s, w) => `${s.name}@${w}`;
const jobs = [];
const shared = new Map();
for (const s of STATES) {
  for (const w of s.widths) {
    if (only && !new RegExp(only).test(keyOf(s, w))) continue;
    const q = JSON.stringify(s.query);
    const id = s.share ? `${s.share}|${s.page}|${w}|${q}|${!!s.motion}` : null;
    if (id && shared.has(id)) shared.get(id).states.push(s);
    else {
      const job = { page: s.page, width: w, query: s.query, motion: !!s.motion, states: [s] };
      jobs.push(job);
      if (id) shared.set(id, job);
    }
  }
}
if (!jobs.length) {
  console.error('nothing matches --only ' + only);
  process.exit(2);
}
// the long jobs first, so the workers finish together
jobs.sort((a, b) => b.states.length - a.states.length || a.width - b.width);

// ───────────── in the page ─────────────
// Everything that can still be arriving: fonts, images near the screen, running animations, requests.
async function settle(page, { extra = 250, motion = false, hold = 0 } = {}) {
  await page.evaluate(async () => {
    // Every font the page declares, not only those already asked for (a script's letters load late)
    await Promise.all([...document.fonts].map((f) => f.load().catch(() => {})));
    await document.fonts.ready;
    const near = [...document.images].filter((i) => {
      const r = i.getBoundingClientRect();
      return r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > -1500 && r.top < innerHeight + 1500;
    });
    await Promise.all(near.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))));
    await Promise.all(near.map((i) => Promise.race([i.decode?.().catch(() => {}), new Promise((r) => setTimeout(r, 3000))])));
  });
  if (hold) await page.waitForTimeout(hold);
  for (let n = 0; n < 100; n++) {
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running' && a.timeline instanceof DocumentTimeline && a.effect?.getComputedTiming().iterations !== Infinity).length,
    );
    if (!running) break;
    await page.waitForTimeout(80);
  }
  if (motion) {
    // What never ends (drifts, glows) is frozen at its start, so each run holds the same frame
    await page.evaluate(() => {
      for (const a of document.getAnimations()) {
        if (a.timeline instanceof DocumentTimeline && a.effect?.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = 0; }
      }
    });
  }
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(extra);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Things arrive as they scroll into view: walk the whole page once, then come back to the top
async function scrollThrough(page) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(VIEW_HEIGHT * 0.6);
  for (let y = 0; y < total + step; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(110);
  }
  await page.evaluate(async () => {
    const shown = [...document.images].filter((i) => {
      const r = i.getBoundingClientRect();
      return !i.complete && r.width > 0 && r.right > 0 && r.left < innerWidth;
    });
    await Promise.all(shown.map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 2500); })));
  });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(250);
}

// Parts of the page follow the scroll position (scroll-driven animations, values eased in script).
// Give them frames to arrive at their place.
async function scrollDrawn(page, frames = 40) {
  // Frames, not milliseconds: a busy machine draws fewer of them, and eased values need them
  await page.evaluate((n) => new Promise((done) => { let i = 0; const tick = () => (++i >= n ? done() : requestAnimationFrame(tick)); tick(); }), frames);
}

async function scrollTo(page, target, by = 0, frames = 30) {
  await page.evaluate(async ({ target, by }) => {
    const y = typeof target === 'number' ? target : document.querySelector(target).getBoundingClientRect().top + scrollY - by;
    window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  }, { target, by });
  await scrollDrawn(page, frames);
}

async function runStep(page, step) {
  if (step.click) await page.locator(step.click).first().click({ timeout: 8000 });
  else if (step.hover) await page.locator(step.hover).first().hover({ timeout: 8000 });
  else if (step.key) await page.keyboard.press(step.key);
  else if (step.fill) await page.locator(step.fill[0]).first().fill(step.fill[1], { timeout: 8000 });
  else if (step.scrollTo !== undefined) await scrollTo(page, step.scrollTo, step.by);
  else if (step.waitFor) await page.locator(step.waitFor).first().waitFor({ state: 'attached', timeout: 8000 });
  else if (step.wait) await page.waitForTimeout(step.wait);
  else throw new Error('unknown step ' + JSON.stringify(step));
}

// The words and the size of what is recorded. For the screen: only text that is on it.
function readFacts({ selector }) {
  const clean = (t) => t.replace(/\s+/g, ' ').trim();
  const visible = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true, contentVisibilityAuto: true });
  if (selector !== 'viewport') {
    const el = document.querySelector(selector);
    const r = el.getBoundingClientRect();
    return { element: { w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 }, text: clean(el.innerText), pageHeight: document.documentElement.scrollHeight };
  }
  const parts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = clean(n.textContent);
    if (!t || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION'].includes(n.parentElement.tagName)) continue;
    if (!visible(n.parentElement) || n.parentElement.closest('[inert],[aria-hidden=true]') && getComputedStyle(n.parentElement).visibility === 'hidden') continue;
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) parts.push(t);
  }
  return { element: { w: innerWidth, h: innerHeight }, text: parts.join(' | '), pageHeight: document.documentElement.scrollHeight };
}

// Shoot until two pictures in a row are the same: whatever was still easing or being repainted has finished
async function stableShot(take) {
  let prev = await take();
  for (let n = 0; n < 8; n++) {
    await new Promise((r) => setTimeout(r, 150));
    const next = await take();
    if (next.equals(prev)) return { buf: next, unstable: false };
    prev = next;
  }
  return { buf: prev, unstable: true };
}

const HIDE_CHROME = 'html { scroll-behavior: auto !important; } header.nav, .nav, .tabbar, .menu, .menu-rim, .skip-link { visibility: hidden !important; }';

// ───────────── one job: load a page once, record its states ─────────────
async function runJob(browser, job) {
  const results = {};
  const context = await browser.newContext({
    viewport: { width: job.width, height: VIEW_HEIGHT },
    deviceScaleFactor: 1,
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    colorScheme: 'light',
    reducedMotion: job.motion ? 'no-preference' : 'reduce',
  });
  // The site works out "in 3 days, 22 hours" from the real clock and re-reads it every 30 seconds, so a
  // page that has been open a while says "21 hours". Slow timers (10 s or more) are made to never fire, so
  // every page keeps the words it was loaded with. (The clock itself runs normally: some animations use it.)
  await context.addInitScript(() => {
    const realSetInterval = window.setInterval;
    window.setInterval = (fn, ms, ...rest) => (ms >= 10000 ? 0 : realSetInterval(fn, ms, ...rest));
  });
  const page = await context.newPage();
  const bucket = { console: [], page: [], failed: [] };
  const origin = new URL(base).origin;
  const plain = (u) => u.replace(origin, '');
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && bucket.console.push(`${m.type()}: ${m.text().slice(0, 300)}`));
  page.on('pageerror', (e) => bucket.page.push(e.message.slice(0, 300)));
  page.on('requestfailed', (r) => bucket.failed.push(`${plain(r.url())} ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && bucket.failed.push(`${plain(r.url())} HTTP ${r.status()}`));
  try {
    const first = job.states[0];
    const url = addressOf(job.page, job.query);
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('main', { timeout: 15000 });
    if (job.states.some((s) => (s.prep || (s.shot === 'viewport' ? 'light' : 'full')) === 'full')) await scrollThrough(page);
    await settle(page, { motion: job.motion, hold: first.settle || 0 });

    for (const s of job.states) {
      const key = keyOf(s, job.width);
      const crop = s.shot !== 'viewport';
      const mark = { console: [...bucket.console], page: [...bucket.page], failed: [...bucket.failed] };
      bucket.console.length = bucket.page.length = bucket.failed.length = 0;
      try {
        for (const step of s.steps) {
          await runStep(page, step);
          await page.waitForTimeout(60);
        }
        if (crop) {
          await page.addStyleTag({ content: HIDE_CHROME }).then((h) => h.evaluate((e) => (e.id = '__hide')));
          await scrollTo(page, s.shot, 0);
          await page.mouse.move(job.width - 2, VIEW_HEIGHT - 2);
        }
        await settle(page, { motion: job.motion, hold: s.steps.length ? s.settle || 0 : 0 });
        const file = `${key}.png`;
        // A crop is cut from the page where it lies, with no scrolling of its own: where the page has been
        // scrolled to is part of how it is drawn (a card that holds its place, fades as a part passes)
        const take = async () => {
          if (!crop) return page.screenshot({ caret: 'hide' });
          // The part must still be where it was scrolled to (something above may have changed height)
          for (let n = 0; n < 5; n++) {
            const off = await page.locator(s.shot).first().evaluate((el) => el.getBoundingClientRect().top);
            if (Math.abs(off) < 0.5) break;
            await scrollTo(page, s.shot, 0);
          }
          const r = await page.locator(s.shot).first().evaluate((el) => {
            const b = el.getBoundingClientRect();
            return { l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY };
          });
          const x = Math.floor(r.l), y = Math.floor(r.t);
          return page.screenshot({ caret: 'hide', fullPage: true, clip: { x, y, width: Math.ceil(r.r) - x, height: Math.ceil(r.b) - y } });
        };
        const { buf, unstable } = await stableShot(take);
        const facts = await page.evaluate(readFacts, { selector: crop ? s.shot : 'viewport' });
        results[key] = {
          buf, file, state: s.name, width: job.width, page: s.page, ...(unstable ? { unstable: true } : {}), ...facts,
          errors: {
            console: [...mark.console, ...bucket.console],
            page: [...mark.page, ...bucket.page],
            failed: [...mark.failed, ...bucket.failed],
          },
        };
        if (crop) await page.evaluate(() => document.getElementById('__hide')?.remove());
      } catch (e) {
        results[key] = { file: null, state: s.name, width: job.width, page: s.page, captureError: String(e.message).split('\n')[0] };
        console.log(`  FAILED ${key}: ${results[key].captureError}`);
        if (crop) await page.evaluate(() => document.getElementById('__hide')?.remove()).catch(() => {});
      }
      bucket.console.length = bucket.page.length = bucket.failed.length = 0;
    }
  } catch (e) {
    for (const s of job.states) {
      const key = keyOf(s, job.width);
      results[key] ||= { file: null, state: s.name, width: job.width, page: s.page, captureError: 'page did not load: ' + String(e.message).split('\n')[0] };
      console.log(`  FAILED ${key}: ${results[key].captureError}`);
    }
  } finally {
    await context.close();
  }
  return results;
}

// ───────────── go ─────────────
const dir = path.join(SHOTS, out);
const factsFile = path.join(dir, 'facts.json');
if (!only) rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
const results = existsSync(factsFile) && only ? JSON.parse(readFileSync(factsFile, 'utf8')) : {};

const t0 = Date.now();
const browser = await chromium.launch({ args: ['--disable-lcd-text', '--font-render-hinting=none', '--disable-font-subpixel-positioning'] });
const queue = [...jobs];
let done = 0;
const total = jobs.reduce((n, j) => n + j.states.length, 0);
// Each job is loaded twice, from scratch. A state whose two pictures (or words) disagree was caught at a
// moment when something was still settling (a carousel that had not yet found its card, a card still on
// its way), so it is taken again, up to four more times, until two loads agree. --passes 1 skips the check.
const same = (a, b) => a.buf && b.buf && a.buf.equals(b.buf) && a.text === b.text;
async function captureJob(job) {
  const first = await runJob(browser, job);
  if (passes < 2) return first;
  let second = await runJob(browser, job);
  const final = {};
  const pending = [];
  for (const s of job.states) {
    const k = keyOf(s, job.width);
    if (same(first[k], second[k]) || (first[k].captureError && second[k].captureError)) final[k] = first[k];
    else pending.push(s);
  }
  for (let round = 0; pending.length && round < 4; round++) {
    const sub = { ...job, states: [...pending] };
    const more = await runJob(browser, sub);
    for (const s of [...pending]) {
      const k = keyOf(s, job.width);
      const candidates = [first[k], second[k], more[k]];
      const agreeing = candidates.find((a, i) => candidates.some((b, j) => i !== j && same(a, b)));
      if (agreeing) { final[k] = agreeing; pending.splice(pending.indexOf(s), 1); }
      else second[k] = more[k]; // keep the newest two to compare against the first on the next round
    }
  }
  for (const s of pending) final[keyOf(s, job.width)] = { ...second[keyOf(s, job.width)], unstable: true };
  return final;
}

await Promise.all(
  Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (queue.length) {
      const job = queue.shift();
      const res = await captureJob(job);
      mkdirSync(dir, { recursive: true });
      for (const [k, r] of Object.entries(res)) {
        if (r.buf) writeFileSync(path.join(dir, r.file), r.buf);
        delete r.buf;
        results[k] = r;
      }
      done += job.states.length;
      process.stdout.write(`\r  ${done}/${total} states`);
    }
  }),
);
await browser.close();
const sorted = Object.fromEntries(Object.entries(results).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(factsFile, JSON.stringify(sorted, null, 1));
const failed = Object.values(sorted).filter((r) => r.captureError).length;
console.log(`\n  ${total} states in ${((Date.now() - t0) / 1000).toFixed(1)}s → checks/.shots/${out}/ (${failed} could not be captured)`);
process.exit(failed ? 1 : 0);
