import { slug, text, uniqueKey, warnIn } from '../../lib/content.js';

/*
  A program page's content, checked once (see ProgramContent in panchakshari.js). Like
  normalizeNav (components/nav/navContent.js), normalizeProgram() takes the content as an
  editor or the CMS wrote it and returns one dependable shape: sections whose kind has no
  component, or that lack what they need, are dropped with a warning in development; so are
  incomplete entries inside them; ids are made safe and unique. It never throws.
*/

const warn = warnIn('program content');

/** Ids the page already uses for something else. */
const RESERVED = new Set(['main', 'root', 'hero-title']);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{2}:\d{2}$/;
/** A zone's offset from UTC: '+05:30' */
const OFFSET = /^[+-]\d{2}:\d{2}$/;
/** A language's tag, as a batch names its own: 'hi', 'en', 'pt-BR' */
const LANG = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
/** What a schedule's choice of batch is called for screen readers, and the viewer's own time
    beside the program's, when the content doesn't say */
const BATCHES_LABEL = 'Batches';
const YOURS = 'your time';
/** What a faq's control that shows or hides every answer says (FaqDialogueFold), when the
    content doesn't say */
const FAQ_SHOW_ALL = 'Show all answers';
const FAQ_HIDE_ALL = 'Hide all answers';

/** An ISO date that is a real day (not 2027-02-30). */
function isDay(v) {
  const d = ISO_DATE.test(v) && new Date(`${v}T00:00:00Z`);
  return Boolean(d) && !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}
/** The brush markers a step may be keyed with (icons/Ornament) */
const STEP_MARKS = new Set(['dot', 'drop', 'flame']);
/** A steps section's span: a year at most, so a calendar of it stays a calendar */
const MAX_SPAN = 366;

const list = (v) => (Array.isArray(v) ? v : []);
/** Trimmed non-empty strings only. */
const strings = (v) => list(v).map(text).filter(Boolean);

/**
 * A string, or a list of strings, { text, href } links and { text, section } links to a section
 * of the page (by its id), with the empty parts dropped; '' if nothing is left. Whether a
 * section link's section is on the page is known only once every section is in (linkSections).
 */
function toRich(raw) {
  if (!Array.isArray(raw)) return text(raw);
  const parts = raw
    .map((p) => {
      if (typeof p === 'string') return p;
      const t = text(p?.text);
      const href = text(p?.href);
      const section = slug(p?.section);
      if (t && section) return { text: t, section };
      return t && href ? { text: t, href } : t;
    })
    .filter(Boolean);
  return parts.length ? parts : '';
}

/** An opening line, or closing words (Lines): a string, or a list of lines, each a string or { text, strong: true }, with
    the empty ones dropped; '' if nothing is left. */
function toLines(raw) {
  if (!Array.isArray(raw)) return text(raw);
  const lines = raw
    .map((l) => {
      if (typeof l === 'string') return text(l);
      const t = text(l?.text);
      return t && l.strong === true ? { text: t, strong: true } : t;
    })
    .filter(Boolean);
  return lines.length ? lines : '';
}

/** `rich` with each link to a section that isn't on the page (`ids`) left as its words. */
function linkSections(rich, ids, why) {
  if (!Array.isArray(rich)) return rich;
  return rich.map((p) => {
    if (!p.section || ids.has(p.section)) return p;
    warn(`${why}: no section "${p.section}" on the page to link to, so its words are left plain`);
    return p.text;
  });
}

/** A section's photograph, `{ src, alt, position?, positionNarrow? }`; none without a src. */
function toPhoto(raw) {
  const src = text(raw?.src);
  if (!src) return undefined;
  return {
    src,
    alt: text(raw.alt),
    position: text(raw.position) || undefined,
    positionNarrow: text(raw.positionNarrow) || undefined,
  };
}

/** Where a painting's subject is, two shares of it ('50% 23%'): across, then down */
const FOCUS = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%$/;

/**
 * A painting a passage or a step may be set over, `{ src, focus? }` (decorative, so no alt);
 * none without a src. focus is where its subject is, as `{ x, y }` ('50%'), when it is not at
 * its centre; one out of the painting is left out, so the subject is taken as centred.
 */
function toBackdrop(raw, why) {
  const src = text(raw?.src);
  if (!src) return undefined;
  const [, x, y] = FOCUS.exec(text(raw.focus)) ?? [];
  const focusOk = x !== undefined && Number(x) <= 100 && Number(y) <= 100;
  if (raw.focus && !focusOk) warn(`${why}: a backdrop's focus is "x% y%" within the painting, so it was taken as centred`);
  return { src, focus: focusOk ? { x: `${x}%`, y: `${y}%` } : undefined };
}

function toCta(raw) {
  const label = text(raw?.label);
  const href = text(raw?.href);
  return label && href ? { label, href } : undefined;
}

/**
 * One checker per kind: takes the raw section, returns its fields (the common ones, kind and
 * id, are added after) or null when it lacks what it needs, saying why through `why`.
 */
const CHECKS = {
  prose(raw, why) {
    const quoteText = text(raw.quote?.text);
    const quoteName = text(raw.quote?.name);
    if (raw.quote && !(quoteText && quoteName)) warn(`${why}: a quote needs its words and a name, so it was left out`);
    const quote = quoteText && quoteName ? { text: quoteText, name: quoteName } : undefined;
    const body = strings(raw.body);
    const lede = toLines(raw.lede) || undefined;
    if (!lede && !quote && !body.length) return null;
    return {
      lede,
      quote,
      body,
      coda: text(raw.coda) || undefined,
      emblem: text(raw.emblem) || undefined,
      invocation: text(raw.invocation) || undefined,
      photo: toPhoto(raw.photo),
      backdrop: toBackdrop(raw.backdrop, why),
    };
  },

  list(raw, why) {
    // A plain string is an item of words alone
    const items = list(raw.items)
      .map((it, i) => {
        const words = typeof it === 'string' ? text(it) : text(it?.text);
        if (!words) return void warn(`${why} item ${i + 1}: needs its words, so it was left out`);
        return {
          text: words,
          tag: text(it?.tag) || undefined,
          name: text(it?.name) || undefined,
          emblem: text(it?.emblem) || undefined,
          painting: text(it?.painting) || undefined,
          gold: text(it?.gold) || undefined,
        };
      })
      .filter(Boolean);
    if (!items.length) return null;
    return {
      intro: text(raw.intro) || undefined,
      items,
      outro: toLines(raw.outro) || undefined,
      cta: toCta(raw.cta),
      emblem: text(raw.emblem) || undefined,
    };
  },

  mantra(raw, why) {
    const syllables = list(raw.syllables)
      .map((s, i) => {
        const sound = text(s?.sound);
        if (!sound) return void warn(`${why} syllable ${i + 1}: needs its sound, so it was left out`);
        return { sound, element: text(s.element), meaning: text(s.meaning) || undefined, script: text(s.script) || undefined, emblem: text(s.emblem) || undefined, form: text(s.form) || undefined };
      })
      .filter(Boolean);
    if (!syllables.length) return null;
    const terms = list(raw.terms)
      .map((t, i) => {
        const word = text(t?.word);
        const meaning = text(t?.meaning);
        return word && meaning ? { word, meaning } : void warn(`${why} term ${i + 1}: needs a word and its meaning, so it was left out`);
      })
      .filter(Boolean);
    const omSound = text(raw.om?.sound);
    return {
      terms,
      intro: toLines(raw.intro) || undefined,
      syllables,
      bridge: text(raw.bridge) || undefined,
      om: omSound ? { sound: omSound, text: text(raw.om.text), script: text(raw.om.script) || undefined } : undefined,
      body: strings(raw.body),
    };
  },

  steps(raw, why) {
    const steps = list(raw.steps)
      .map((s, i) => {
        const at = `${why} step ${i + 1}`;
        const title = text(s?.title);
        if (!title) return void warn(`${at}: needs a title, so it was left out`);
        const on = strings(s.on).filter((d) => isDay(d) || void warn(`${at}: "${d}" is not an ISO date, so it was left out`));
        const mark = text(s.mark);
        if (mark && !STEP_MARKS.has(mark)) warn(`${at}: no marker "${mark}", so it is marked as plain`);
        return {
          title,
          text: text(s.text),
          on: on.length ? [...new Set(on)].sort() : undefined,
          label: text(s.label) || undefined,
          duration: text(s.duration) || undefined,
          mark: STEP_MARKS.has(mark) ? mark : undefined,
          backdrop: toBackdrop(s.backdrop, at),
        };
      })
      .filter(Boolean);
    if (!steps.length) return null;
    const days = raw.span?.days;
    const spanOk = isDay(text(raw.span?.start)) && Number.isInteger(days) && days > 0 && days <= MAX_SPAN;
    if (raw.span && !spanOk) warn(`${why}: a span needs an ISO start and 1 to ${MAX_SPAN} days, so it was left out`);
    return {
      intro: text(raw.intro) || undefined,
      span: spanOk ? { start: text(raw.span.start), days } : undefined,
      steps,
      cta: toCta(raw.cta),
      note: text(raw.note) || undefined,
    };
  },

  schedule(raw, why) {
    const batchIds = new Set();
    const batches = list(raw.batches)
      .map((b, i) => {
        const at = `${why} batch ${i + 1}`;
        const label = text(b?.label);
        const sessions = list(b?.sessions)
          .map((s, j) => {
            const name = text(s?.name);
            const on = strings(s?.on);
            const from = text(s?.from);
            // An end is optional (a session that simply begins); one that isn't a time is dropped
            const to = CLOCK.test(text(s?.to)) ? text(s.to) : undefined;
            const ok = name && on.length && on.every(isDay) && CLOCK.test(from);
            return ok ? { name, day: text(s?.day) || undefined, text: text(s?.text) || undefined, on: [...new Set(on)].sort(), from, to } : void warn(`${at} session ${j + 1}: needs a name, ISO dates and an HH:MM time, so it was left out`);
          })
          .filter(Boolean);
        if (!label || !sessions.length) return void warn(`${at}: needs a label and a session, so it was left out`);
        const id = uniqueKey(slug(b.id) || slug(label) || 'batch', (k) => batchIds.has(k));
        batchIds.add(id);
        const lang = text(b.lang);
        return { id, label, lang: LANG.test(lang) ? lang : undefined, tag: text(b.tag) || undefined, localTime: toCta(b.localTime), sessions };
      })
      .filter(Boolean);
    if (!batches.length) return null;
    const localTime = toCta(raw.localTime);
    const offset = text(raw.zone?.offset);
    // Without a usable offset the viewer's own times can't be worked out; the times still read
    if (raw.zone?.offset && !OFFSET.test(offset)) warn(`${why}: the zone's offset "${offset}" is not like "+05:30", so no local times are shown`);
    return {
      summary: text(raw.summary) || undefined,
      zone: { offset: OFFSET.test(offset) ? offset : '', label: text(raw.zone?.label), yours: text(raw.zone?.yours) || YOURS },
      batches,
      batchesLabel: text(raw.batchesLabel) || BATCHES_LABEL,
      localTime,
      cta: toCta(raw.cta),
      note: text(raw.note) || undefined,
      notes: list(raw.notes)
        .map((n) => ({ label: text(n?.label), text: text(n?.text) }))
        .filter((n) => n.label && n.text),
    };
  },

  faq(raw, why) {
    const items = list(raw.items)
      .map((it, i) => {
        const q = text(it?.q);
        const a = toRich(it?.a);
        return q && a ? { q, a } : void warn(`${why} question ${i + 1}: needs a question and an answer, so it was left out`);
      })
      .filter(Boolean);
    if (!items.length) return null;
    return { items, showAll: text(raw.showAll) || FAQ_SHOW_ALL, hideAll: text(raw.hideAll) || FAQ_HIDE_ALL };
  },
};

/**
 * Checks and completes a program's content. `kinds` is the registry of section kinds the page
 * can draw (components/program/sections.js): a section of any other kind is left out.
 * Returns the content with `sections` as { kind, id, eyebrow?, title, …the kind's fields },
 * and `sectionNav` as the section navigator's props ({ label, items, join? }) or null.
 */
export function normalizeProgram(input, kinds) {
  const content = input && typeof input === 'object' ? input : {};
  // A section's heading is `${id}-title`, so neither name may be taken by another section
  const used = new Set(RESERVED);
  const sections = [];
  const navItems = [];
  list(content.sections).forEach((raw, i) => {
    const where = `section ${i + 1}`;
    const kind = text(raw?.kind);
    if (!kind || !Object.hasOwn(kinds, kind)) return void warn(`${where}: no kind "${kind}" to draw it, so it was left out`, raw);
    const title = text(raw.title);
    const fields = title && CHECKS[kind]?.(raw, `${where} (${kind})`);
    if (!fields) return void warn(`${where} (${kind}): needs a title and its content, so it was left out`, raw);
    const base = slug(raw.id) || slug(title) || kind;
    const id = uniqueKey(base, (k) => used.has(k) || used.has(`${k}-title`));
    if (id !== raw.id) warn(`${where}: id "${raw.id ?? ''}" is used as "${id}"`);
    used.add(id).add(`${id}-title`);
    sections.push({ kind, id, eyebrow: text(raw.eyebrow) || undefined, title, titleEm: text(raw.titleEm) || undefined, ...fields });
    navItems.push({ id, label: text(raw.navLabel) || title });
  });
  // The answers' links to sections, now that every section's id is known
  const ids = new Set(sections.map((s) => s.id));
  for (const s of sections) {
    if (s.kind === 'faq') s.items = s.items.map((it) => ({ ...it, a: linkSections(it.a, ids, `faq "${it.q}"`) }));
  }
  return { ...content, sections, closing: toClosing(content.closing), sectionNav: toSectionNav(content, navItems) };
}

/** A closing's days, strung as beads (ClosingMala): a mala's 108 at most */
const MAX_BEADS = 108;

/** The page's last word (ProgramClosing), or undefined without its line. Its painting needs
    its src, and its marker is one of the steps' brush markers; another is left out. `days` (a whole number of beads),
    `deadline` ({ on: ISO date, label }) and `photo` ({ src, alt, … }) are for the designs that
    draw them; each is left out when incomplete. */
function toClosing(raw) {
  const line = text(raw?.text);
  if (!line) return void (raw && warn('closing: needs its line, so it was left out'));
  const painting = text(raw.painting?.src) ? raw.painting : undefined;
  if (raw.painting && !painting) warn('closing: a painting needs its src, so it was left out');
  const mark = text(raw.mark);
  if (mark && !STEP_MARKS.has(mark)) warn(`closing: no marker "${mark}", so it was left out`);
  const days = Number.isInteger(raw.days) && raw.days > 0 && raw.days <= MAX_BEADS ? raw.days : undefined;
  if (raw.days !== undefined && !days) warn(`closing: days must be a whole number from 1 to ${MAX_BEADS}, so they were left out`);
  const deadlineOn = text(raw.deadline?.on);
  const deadlineLabel = text(raw.deadline?.label);
  const deadline = isDay(deadlineOn) && deadlineLabel ? { on: deadlineOn, label: deadlineLabel } : undefined;
  if (raw.deadline && !deadline) warn('closing: a deadline needs an ISO date and a label, so it was left out');
  const photo = text(raw.photo?.src) ? raw.photo : undefined;
  if (raw.photo && !photo) warn('closing: a photo needs its src, so it was left out');
  return {
    text: line,
    note: text(raw.note) || undefined,
    cta: toCta(raw.cta),
    after: text(raw.after) || undefined,
    painting,
    mark: STEP_MARKS.has(mark) ? mark : undefined,
    days,
    deadline,
    photo,
  };
}

/** A page with this many sections or more gets the section navigator unless its content says otherwise */
const SECTION_NAV_FROM = 4;
/** What the navigator is called, and what its bar does, for screen readers when the content doesn't say */
const SECTION_NAV_LABEL = 'On this page';
const SECTION_NAV_SHOW_ALL = 'Show all sections';
/** The marks either side of the current name: the brush divider's halves, or none */
const SECTION_NAV_MARKS = new Set(['rules', 'none']);

/**
 * The section navigator's props (components/nav/section/SectionNav), or null for none:
 * content.sectionNav false turns it off, true (or an object) on; left out, a long page has
 * one. A section is named by its navLabel, or else its title (every section kept has one).
 * Fewer than two names make nothing to move between. A Join at its end needs the object's
 * `join` (its short label) and the program's call (its address).
 */
function toSectionNav(content, items) {
  const raw = content.sectionNav;
  const asked = raw && typeof raw === 'object' ? raw : {};
  const on = raw === false ? false : raw === true || raw === asked || items.length >= SECTION_NAV_FROM;
  if (!on || items.length < 2) return null;
  const cta = toCta(content.cta);
  const joinLabel = text(asked.join);
  if (joinLabel && !cta) warn('sectionNav: a join needs the program\'s cta for its address, so it was left out');
  return {
    label: text(asked.label) || SECTION_NAV_LABEL,
    showAll: text(asked.showAll) || SECTION_NAV_SHOW_ALL,
    mark: SECTION_NAV_MARKS.has(asked.mark) ? asked.mark : 'rules',
    items,
    join: joinLabel && cta ? { label: joinLabel, href: cta.href } : undefined,
  };
}
