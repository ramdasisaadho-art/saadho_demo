import { useAddress, write } from '../tools/address.js';

/** Select one of a named set of drawings, keeping it in the playground link. */
export function useDrawing(key, drawings, first) {
  const params = new URLSearchParams(useAddress().split('?')[1]);
  const id = params.get(key);
  return [Object.hasOwn(drawings, id) ? id : first, (choice) => write({ [key]: choice })];
}
