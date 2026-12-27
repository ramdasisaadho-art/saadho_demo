import { sep } from 'node:path';
import { CHANGED } from '../waits.js';
import { Refused, tasksIn } from './files.js';
import { tasksFolder } from './folder.js';

/*
  The board's own small address on the dev server, /tasks/api: the page reads the tasks here, and what is pressed or written
  there is brought to their files (files.js). astro.config.mjs puts it in `make dev` only.

    GET  /tasks/api/all              every task
    GET  /tasks/api/waits            { waits }: how many are to be reviewed
    GET  /tasks/api/pictures/<file>
    GET  /tasks/api/stills           the small pictures of components there are: { stills: { 'play-button/strings': when it was made } }
    GET  /tasks/api/stills/<piece>/<version>
    POST /tasks/api/change           one change (files.js, change); answers as `all`, with the task's name
*/

const AT = '/tasks/api/';
const MOST_BYTES = 64 * 1024;
/** Several files written at once are one change (ms). */
const TOGETHER = 60;

/** localhost, or an address in figures: a name of somebody's own that leads to this computer is neither. */
const isOurHost = (host = '') => /^(localhost|\d+\.\d+\.\d+\.\d+|\[[\da-f:]+\])(:\d+)?$/i.test(host);

/**
 * Any page that is open in the same browser can send a request to this computer. Only one that comes from this very site is
 * answered, and to write it has to say where it comes from, and be JSON, which another site can't send without being let.
 */
function guard({ method, headers }) {
  const from = headers['sec-fetch-site'];
  const origin = headers.origin;
  const isOurs = isOurHost(headers.host)
    && (origin === undefined ? method === 'GET' : origin === `http://${headers.host}` || origin === `https://${headers.host}`)
    && (from === undefined || from === 'same-origin' || (from === 'none' && method === 'GET'));
  if (!isOurs) throw new Refused('Only the board itself can ask for this.', 403);
  if (method === 'POST' && !/^application\/json\b/i.test(headers['content-type'] ?? '')) throw new Refused('Changes are sent as JSON.', 415);
}

function decoded(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    throw new Refused('There is nothing here.', 404);
  }
}

async function bodyOf(req) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size > MOST_BYTES) throw new Refused('That is too long.', 413);
    parts.push(part);
  }
  try {
    const body = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (body && typeof body === 'object') return body;
  } catch {
    // Said below
  }
  throw new Refused('That can’t be read.');
}

/** A plugin for Vite's dev server. */
export function taskServer() {
  return {
    name: 'saadho-tasks',
    apply: 'serve',
    configureServer(server) {
      const folder = tasksFolder(server.config.root);
      const tasks = tasksIn(folder);
      // In a worktree it is outside of what is watched
      if (!folder.startsWith(server.config.root + sep)) server.watcher.add(folder);

      async function answer(req) {
        guard(req);
        const [what, ...named] = req.url.slice(AT.length).split('?')[0].split('/').map(decoded);
        const asked = `${req.method} ${what}`;
        if (asked === 'GET all') return tasks.all();
        if (asked === 'GET waits') return { waits: await tasks.waits() };
        if (asked === 'GET stills' && !named.length) return tasks.stills();
        if (asked === 'GET pictures' || asked === 'GET stills') {
          const picture = what === 'stills' ? tasks.still(...named) : tasks.picture(named[0] ?? '');
          if (!picture) throw new Refused('There is no such picture.', 404);
          return picture;
        }
        if (asked === 'POST change') {
          const name = tasks.change(await bodyOf(req));
          return { name, ...(await tasks.all()) };
        }
        throw new Refused('There is nothing here.', 404);
      }

      server.middlewares.use((req, res, next) => {
        if (!req.url.startsWith(AT)) return next();
        const send = (status, type, body) => {
          res.writeHead(status, { 'Content-Type': type, 'Cache-Control': type.startsWith('image/') ? 'private, max-age=3600' : 'no-store', 'X-Content-Type-Options': 'nosniff' });
          res.end(body);
        };
        const json = (status, body) => send(status, 'application/json; charset=utf-8', JSON.stringify(body));
        return answer(req).then(
          (found) => (found.bytes ? send(200, found.type, found.bytes) : json(200, found)),
          (error) => {
            if (!(error instanceof Refused)) server.config.logger.error(`tasks: ${error.stack}`);
            json(error.status ?? 500, { wrong: error instanceof Refused ? error.message : 'Something went wrong on the way to the file.' });
          },
        );
      });

      let soon;
      server.watcher.on('all', (event, path) => {
        if (!path.startsWith(folder + sep) || path.slice(folder.length).includes('/.')) return;
        clearTimeout(soon);
        soon = setTimeout(async () => server.environments.client.hot.send(CHANGED, { waits: await tasks.waits() }), TOGETHER);
      });
    },
  };
}
