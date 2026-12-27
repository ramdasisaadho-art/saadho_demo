const DAY = 86400000;
const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });

/** When something was, as one says it: “today, 14:32”, “yesterday, 9:05”, “12 December”. */
export function sayWhen(said) {
  const at = new Date(said.replace(' ', 'T'));
  if (Number.isNaN(at.getTime())) return said;
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / DAY);
  if (days > 1 || days < 0) return date.format(at);
  return `${days ? 'yesterday' : 'today'}, ${clock.format(at)}`;
}
