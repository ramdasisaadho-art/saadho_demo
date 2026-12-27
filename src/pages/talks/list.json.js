/* /talks/list.json: every talk, newest first, with what the list shows and the search begins with
   (lib/talks/load.js). The talks page is built with its first talks and fetches the rest from here. */
import { listedTalks } from '#lib/talks/listed.js';

export const GET = async () => Response.json(await listedTalks());
