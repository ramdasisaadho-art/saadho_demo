/* The number or address someone signs in with. */

/** Texted codes reach Indian mobiles only; everyone else signs in with an emailed code. */
export const inIndia = () => {
  try {
    return /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone);
  } catch {
    return true;
  }
};

/** The 10 digits of an Indian mobile, forgiving a pasted +91 / 91 / 0 in front. */
const mobileDigits = (raw) => {
  const d = raw.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) return d.slice(2);
  if (d.length === 11 && d.startsWith('0')) return d.slice(1);
  return d;
};
export const mobileOk = (raw) => /^[6-9]\d{9}$/.test(mobileDigits(raw));
/** Typed something that can't be an Indian mobile (another country code, too long, wrong start). */
export const looksForeign = (raw) => {
  const t = raw.trim();
  const d = mobileDigits(t);
  return (t.startsWith('+') && !t.startsWith('+91')) || d.length > 10 || /^[1-5]/.test(d);
};
export const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const prettyMobile = (raw) => {
  const d = mobileDigits(raw);
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
};
