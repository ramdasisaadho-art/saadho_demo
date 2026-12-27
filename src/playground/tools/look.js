import { NO_THEME, THEMES } from '#studies/themes.js';
import { standingOf, ON_SITE } from './piece.js';
import { GROUNDS } from './grounds.js';

/*
  How a piece is looked at, as the address says it, so that a link or a screenshot shows exactly that:
    ?version=ring       one of its versions, large; several (ring,bead), or all of them, side by side, as it is unless it says so
    ?state=playing      one of its states;  state=all: all of them, beside each other
    ?way=playing.paused the way from one to the other, played;  over=1: again and again
    ?on=night           what it lies on, or all
    ?speed=0.1          1, 0.25, 0.1, or 0: stopped, at=0.4 of the way through
    ?motion=0           reduced motion, as if it were asked for
    ?room=360           the width of its room, a screen of its own
    ?theme=dusk         one of the site's themes
    ?fill=1             the piece alone in the window, with the tools
    ?page=talk          of a piece that has a part on several pages, the one it is looked at on
    ?tools=0            the piece alone, without any of the playground: what its frames show. With no version, all of them, but
                        of what fills a page or needs a screen of its own the one on the site
*/
export const ALL = 'all';
/** The name of the frame one looks at a version large in (Large.jsx). */
export const LARGE = 'large';
export const SPEEDS = ['1', '0.25', '0.1', '0'];
export const ROOMS = ['360', '390', '768', '1024', '1200'];
export const NO_ROOM = 'as here';
/** What is chosen on a piece; it stays behind as one goes to another. */
export const CHOICES = ['state', 'way', 'over', 'on', 'speed', 'at', 'motion', 'room', 'theme'];

const orAll = (names) => (names.length > 1 ? [...names, ALL] : names);

/** What the address says for every version of it alike. piece: pieces.js, or loaded. */
function sharedOf(params, piece, states, ways) {
  const of = (key, names, own) => (names.includes(params.get(key)) ? params.get(key) : own);
  const at = Number(params.get('at') ?? 0.5);
  return {
    states,
    ways,
    grounds: orAll(piece.on ?? Object.keys(GROUNDS)),
    way: of('way', ways, null),
    isOver: params.get('over') === '1',
    speed: of('speed', SPEEDS, '1'),
    at: at >= 0 && at <= 1 ? at : 0.5,
    isStill: params.get('motion') === '0',
    theme: of('theme', THEMES, NO_THEME),
  };
}

const asked = (params, versions) => (params.get('version') ?? '').split(',').filter((name) => versions.includes(name));
const waysOf = (ways) => ways.map((way) => way.join('.'));

/** How a piece stands in its frame (Alone.jsx), with nothing but the address to go by. */
export function lookAlone(params, piece) {
  const versions = Object.keys(piece.versions);
  const states = orAll(Object.keys(piece.states));
  const shared = sharedOf(params, piece, states, waysOf(piece.ways));
  const isOne = piece.screen || piece.wide === 'page';
  const main = versions.find((version) => standingOf(piece, version).status === ON_SITE) ?? versions.find((version) => standingOf(piece, version).status) ?? versions[0];
  const own = asked(params, versions);
  return {
    ...shared,
    state: states.includes(params.get('state')) ? params.get('state') : states[0],
    on: shared.grounds.includes(params.get('on')) ? params.get('on') : shared.grounds[0],
    shown: own.length ? own : isOne && params.get('version') !== ALL ? [main] : versions,
  };
}

/** How it is looked at in the playground. Its states are known once it has been seen (pieces.js, learn). */
export function lookOf(params, piece) {
  const { versions, tile = {}, states: known = {}, ways = [] } = piece;
  const states = orAll(Array.isArray(known) ? known : Object.keys(known));
  const own = asked(params, versions);
  const shown = own.length ? own : versions.length ? versions : [null];
  const shared = sharedOf(params, piece, states, waysOf(ways));
  const ownState = tile.state ?? states[0];
  const on = shared.grounds.includes(params.get('on')) ? params.get('on') : null;
  return {
    ...shared,
    shown,
    isLarge: shown.length === 1,
    ownState,
    // One it hasn't is said by its frame
    state: params.get('state') ?? ownState,
    on,
    groundOf: (version) => on ?? (typeof tile.on === 'object' ? tile.on[version] : tile.on) ?? shared.grounds[0],
    room: ROOMS.includes(params.get('room')) ? params.get('room') : NO_ROOM,
    fills: params.get('fill') === '1',
  };
}

/** The address of a version by itself, as its frame shows it. */
export function frameOf(name, version, { state, way, isOver, speed, at, isStill, theme, on }) {
  const said = { tools: 0, version, state, on, way, over: isOver && way ? 1 : null, speed: speed === '1' ? null : speed, at: speed === '0' ? at : null, motion: isStill ? 0 : null, theme: theme === NO_THEME ? null : theme };
  return `/playground/${name}?${new URLSearchParams(Object.entries(said).filter(([, value]) => value !== null && value !== undefined))}`;
}
