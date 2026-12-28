import { playgroundOf } from '../playground/tools/places.js';

/*
  The ways between the tools, said once: the corner of every page while one works (Study.jsx, finishedPage.js) and the heads
  of the playground, the board and the tasks (playground/tools/ToolLinks.jsx) take their words and order from here.
*/

/** `from`: the address of the page the corner stands on, which the playground opens at; without it, the playground's front door. */
export const toolWays = (from) => [
  { key: 'playground', name: 'Playground', href: from ? playgroundOf(from) : '/playground' },
  { key: 'board', name: 'Board', href: '/board' },
  { key: 'tasks', name: 'Tasks', href: '/tasks' },
];

/** The one the number of what waits for the owner stands at: where they answer. */
export const WAITS_AT = 'board';
