const kept = new Map();

/** What an address of the site's own holds, as JSON: a promise. Each is fetched once; if it can't be had (the connection
    dropped), it is asked for again the next time it is wanted. */
export function fetched(address) {
  if (!kept.has(address)) {
    const asked = fetch(address).then((got) => {
      if (!got.ok) throw new Error(`${address}: ${got.status}`);
      return got.json();
    });
    kept.set(address, asked);
    asked.catch(() => kept.delete(address));
  }
  return kept.get(address);
}
