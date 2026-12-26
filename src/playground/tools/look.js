import { useMemo } from 'react';
import { pageGroups } from '#studies/choiceGroups.js';
import { choose, chosen, takeBack, useChoices } from '#studies/study.js';
import { mainVersion } from './pieces.js';
import { GROUNDS } from './grounds.js';

/*
  How a piece is looked at, as the address says it (the studies' own way, studies/study.js), so that a
  link or a screenshot shows exactly that:
    ?state=playing      one of its states;  state=all: all of them, side by side
    ?way=playing.paused the way from one to the other, played;  over=1: again and again
    ?on=night           what it lies on, or all
    ?version=ring       one of its versions, several (ring,bead), or all, as it is unless it says so (a part of
                        a page, or a piece with a screen of its own: the one on the site, or the first)
    ?speed=0.1          1, 0.25, 0.1, or 0: stopped, at=0.4 of the way through
    ?motion=0           reduced motion, as if it were asked for
    ?room=360           the width of its room, a screen of its own
    ?theme=dusk         one of the site's themes
    ?tools=0            the piece alone, without the tools
*/
export const ALL = 'all';
export const SPEEDS = ['1', '0.25', '0.1', '0'];
export const ROOMS = ['360', '390', '768', '1024', '1200'];
export const NO_ROOM = 'as here';

/** The names on show of those there are, ALL standing for every one. */
const these = (names, all) => (names.includes(ALL) ? all : all.filter((name) => names.includes(name))).filter((name) => name !== ALL);
const orAll = (names) => (names.length > 1 ? [...names, ALL] : names);

export function useLook(piece) {
  const choices = useChoices();
  return useMemo(() => {
    const states = orAll(Object.keys(piece.states));
    const grounds = orAll(piece.on ?? Object.keys(GROUNDS));
    const versions = orAll(Object.keys(piece.versions));
    // To compare from the start; but what fills a page, or needs a screen of its own, is looked at one at a time
    const isOne = Boolean(piece.screen) || piece.wide === 'page';
    const ownVersion = isOne ? mainVersion(piece) : versions.at(-1);
    const ways = piece.ways.map((way) => way.join('.'));
    const of = (key, names, own) => chosen(choices, key, names, own);
    // Several beside each other: ring,bead
    const asked = (choices.get('version') ?? '').split(',').filter((name) => versions.includes(name));
    const at = Number(choices.get('at') ?? 0.5);
    return {
      states,
      grounds,
      versions,
      ways,
      state: of('state', states, states[0]),
      way: of('way', ways, null),
      isOver: choices.get('over') === '1',
      on: of('on', grounds, grounds[0]),
      shown: these(asked.length ? asked : [ownVersion], versions),
      ownVersion,
      isOne,
      speed: of('speed', SPEEDS, '1'),
      at: at >= 0 && at <= 1 ? at : 0.5,
      isStill: choices.get('motion') === '0',
      room: of('room', ROOMS, NO_ROOM),
      theme: pageGroups(choices, {}).theme,
      hasTools: choices.get('tools') !== '0',
    };
  }, [choices, piece]);
}

/** Writes one of these to the address; `unsaid` is what needs no saying. */
export const say = (key, name, unsaid) => choose({ key, unsaid }, name);

/** Another state: no longer on a way. */
export function sayState(state, first) {
  takeBack([{ keys: ['way', 'over'] }]);
  say('state', state, first);
}
