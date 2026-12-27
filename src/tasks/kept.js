/* Something kept in this browser, so that it is there when the page is loaded again. Without storage, until the page is left. */
export function kept(key) {
  let now;
  return {
    read(first) {
      if (now === undefined) {
        try {
          now = JSON.parse(localStorage.getItem(key));
        } catch {
          // Nothing, or nothing that can be read
        }
      }
      return now ?? first;
    },
    write(value) {
      now = value;
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Not remembered, then
      }
    },
  };
}
