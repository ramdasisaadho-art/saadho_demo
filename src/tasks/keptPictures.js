/*
  Pictures on their way to the files, by the id of the change that brings them (store.js). The dev server is started anew often, and the
  page is loaded anew with it: they are kept in this browser until they are there. Without its storage, until the page is left.
*/
const STORE = 'pictures';
const here = new Map();
const addresses = new Map();
let opened;

/** Does one thing with what is stored; null where there is no storage. */
async function stored(mode, what) {
  try {
    opened ??= new Promise((resolve, reject) => {
      const asked = indexedDB.open('saadho-tasks', 1);
      asked.onupgradeneeded = () => asked.result.createObjectStore(STORE);
      asked.onsuccess = () => resolve(asked.result);
      asked.onerror = () => reject(asked.error);
    });
    const request = what((await opened).transaction(STORE, mode).objectStore(STORE));
    return await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return null;
  }
}

export function keepPicture(id, picture) {
  here.set(id, picture);
  // Its bytes, not itself: Safari's engine can't always read a file again that it has stored
  picture.arrayBuffer().then((bytes) => here.has(id) && stored('readwrite', (all) => all.put({ bytes, type: picture.type }, id)));
}

/** The picture; null where it is gone. */
export async function keptPicture(id) {
  if (!here.has(id)) {
    const found = await stored('readonly', (all) => all.get(id));
    if (!found) return null;
    here.set(id, new Blob([found.bytes], { type: found.type }));
  }
  return here.get(id);
}

/** An address to show it by, until it has one of its own; null after the page was loaded anew. */
export function addressOfKept(id) {
  if (!addresses.has(id) && here.has(id)) addresses.set(id, URL.createObjectURL(here.get(id)));
  return addresses.get(id) ?? null;
}

export function letPictureGo(id) {
  here.delete(id);
  if (addresses.has(id)) URL.revokeObjectURL(addresses.get(id));
  addresses.delete(id);
  stored('readwrite', (all) => all.delete(id));
}
