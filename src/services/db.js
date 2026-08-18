/* ---------------------------------------------------------------------------
   IndexedDB via library `idb` — penyimpanan file audio (sound custom & musik).
   Store:
     - sounds : rekaman { id, name, emoji, category, color, blob, createdAt }
     - music  : rekaman { id, name, blob, createdAt }
--------------------------------------------------------------------------- */
import { openDB } from 'idb';

const DB_NAME = 'fgsb-audio-db';
const DB_VERSION = 1;

let dbPromise = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('sounds')) db.createObjectStore('sounds');
        if (!db.objectStoreNames.contains('music')) db.createObjectStore('music');
      },
    });
  }
  return dbPromise;
}

export async function dbGet(store, key) {
  const db = await getDB();
  return db.get(store, key);
}

export async function dbGetAll(store) {
  const db = await getDB();
  return db.getAll(store);
}

export async function dbSet(store, key, value) {
  const db = await getDB();
  return db.put(store, value, key);
}

export async function dbDelete(store, key) {
  const db = await getDB();
  return db.delete(store, key);
}

export async function dbClear(store) {
  const db = await getDB();
  return db.clear(store);
}
