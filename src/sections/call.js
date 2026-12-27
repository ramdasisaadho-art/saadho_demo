import { formNamed } from '#forms/formNamed.js';
import { leadsTo } from '#lib/leadsTo.js';

/** The page's own call (its `cta`), as Call draws it: { label, href }, a link, or { label, form }, a form it opens. */
export async function pageCall({ cta, ...page }) {
  if (!cta) return undefined;
  if (cta.form) return { label: cta.label, form: await formNamed(cta.form) };
  await leadsTo(cta.href, page);
  return { label: cta.label, href: cta.href };
}

/**
 * The call a section makes with <Cta />, as Call draws it: the page's own, or the words
 * and the address the tag gives it, or with form="ask", the form it opens. Nothing without the tag.
 */
export async function callIn(parts, page) {
  const tag = parts.find((p) => p.is === 'Cta');
  if (!tag) return undefined;
  const { form, label, href } = tag.attrs;
  if (form && (!label || href)) throw new Error(`has a <Cta form="${form}" />, which needs a label, the button's words, and no href`);
  // Its own words over the page's address, or the other way round
  const leads = form || href ? { form, href } : { form: page.cta?.form, href: page.cta?.href };
  const cta = { label: label ?? page.cta?.label, ...leads };
  if (!cta.label || !(cta.href || cta.form)) throw new Error('has a <Cta />, but neither it nor the page says its label and where it leads');
  return pageCall({ ...page, cta });
}

/** The words of a section's <Note> (one without a label), a quiet line at its foot. */
export const noteIn = (parts) => parts.find((p) => p.is === 'Note' && !p.attrs.label)?.opening[0]?.text;
