/* /talks/read/<talk>.json: what is said in one talk, in each language it can be read in. The list of talks fetches it for the
   theater (components/talks/theater/); a talk's own page has it in its HTML. */
import { readTalks } from '#lib/talks/listed.js';

export const getStaticPaths = async () => (await readTalks()).map(({ id, said }) => ({ params: { talk: id }, props: { said } }));

export const GET = ({ props }) => Response.json(props.said);
