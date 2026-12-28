const DB_NAME = 'weatherly-offline-db';
const DB_VERSION = 1;
const STORE_NAME = 'api-cache';

const memoryCache = new Map();

function openDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getCachedEntry(key) {
  const mem = memoryCache.get(key);
  if (mem) {
    return {
      ...mem,
      expired: Date.now() > mem.expiresAt,
    };
  }

  const db = await openDatabase();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const entry = req.result;
        if (!entry) {
          resolve(null);
          return;
        }
        memoryCache.set(key, entry);
        resolve({
          ...entry,
          expired: Date.now() > entry.expiresAt,
        });
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function setCachedEntry(key, data, ttlMs = 10 * 60 * 1000) {
  const now = Date.now();
  const entry = {
    key,
    data,
    storedAt: now,
    expiresAt: now + ttlMs,
  };
  memoryCache.set(key, entry);

  const db = await openDatabase();
  if (!db) return;

  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
  } catch {
    // IndexedDB quota or private browsing errors should never break app execution
  }
}

export async function clearAllCache() {
  memoryCache.clear();
  const db = await openDatabase();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
  } catch {
    // ignore
  }
}

export function clearMemoryCache() {
  memoryCache.clear();
}
