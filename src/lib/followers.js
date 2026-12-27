/**
 * Those who want to hear of a change: what useSyncExternalStore needs to follow something that lies outside of React.
 * What it is, and how it is read, stays with whoever keeps it.
 *
 *   let design = OWN;
 *   const { follow, tell } = followers();
 *   export const useDesign = () => useSyncExternalStore(follow, () => design, () => OWN);
 *   export const show = (next) => { design = next; tell(); };
 *
 * events: the window's own that change it too, followers('popstate'): heard once for all, and only while someone follows
 */
export function followers(...events) {
  const all = new Set();
  const tell = () => all.forEach((one) => one());
  return {
    tell,
    follow(one) {
      if (!all.size) events.forEach((name) => window.addEventListener(name, tell));
      all.add(one);
      return () => {
        all.delete(one);
        if (!all.size) events.forEach((name) => window.removeEventListener(name, tell));
      };
    },
  };
}
