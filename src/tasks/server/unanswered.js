import { tasksFolder } from './folder.js';
import { partsKnown } from './parts.js';
import { waitingIn } from './waiting.js';

/* `make tasks`: what was said and has no answer yet. `node src/board/card-file.js` says the same. */
console.log(waitingIn(tasksFolder(process.cwd()), partsKnown(process.cwd())));
