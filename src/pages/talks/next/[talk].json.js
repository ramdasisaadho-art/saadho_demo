/* /talks/next/<talk>.json: the talk that comes after this one, { talk, reason }, or null. Fetched wherever a talk's video has begun,
   for what its end shows (components/talks/next/useAtEnd.jsx). */
import { firstNexts } from '#lib/talks/listed.js';

export const getStaticPaths = async () => (await firstNexts()).map(({ id, next }) => ({ params: { talk: id }, props: { next } }));

export const GET = ({ props }) => Response.json(props.next);
