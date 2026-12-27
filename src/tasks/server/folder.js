import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';

/**
 * Where the tasks are: in the main copy of the repository, whichever of its worktrees asks, since the folder isn't in git and so is
 * there only. TASKS_DIR names another, for trying things out on a copy.
 */
export function tasksFolder(root) {
  if (process.env.TASKS_DIR) return resolve(root, process.env.TASKS_DIR);
  try {
    // The main copy's own .git, from a worktree too
    const git = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return join(dirname(git.trim()), 'tasks');
  } catch {
    // Not a repository
    return join(root, 'tasks');
  }
}
