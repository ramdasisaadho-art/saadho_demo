import { execFileSync } from 'node:child_process';

/** When each piece came, by its name, as git knows it: { button: '2026-12-26T…' }. One it doesn't know yet has just come. */
export function arrivals() {
  try {
    const log = execFileSync('git', ['log', '--no-renames', '--diff-filter=A', '--name-only', '--format=@%aI', '--', 'src/playground/*/piece.jsx'], { encoding: 'utf8' });
    let day;
    const came = {};
    for (const line of log.split('\n')) {
      if (line.startsWith('@')) day = new Date(line.slice(1)).toISOString();
      else if (line) came[line.split('/')[2]] ??= day;
    }
    return came;
  } catch {
    // No git here: they stand by name
    return {};
  }
}
