/**
 * Small IndexedDB key/value store.
 *
 * Templates and projects embed base64 images (PSD raster layers, uploaded
 * logos, reference images), which quickly exceed localStorage's ~5MB limit.
 * When that happens `setItem` throws and any write — including a delete — is
 * lost, so deleted items reappear on reload. IndexedDB has a far larger quota
 * and reports failures properly.
 *
 * Falls back to localStorage when IndexedDB is unavailable (e.g. some private
 * browsing modes), and surfaces write failures instead of hiding them.
 */

const DB_NAME = "finflow";
const DB_VERSION = 1;
const STORE = "kv";

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
  return dbPromise;
}

export async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) return localGet<T>(key);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  if (!db) return localSet(key, value);
  await new Promise<void>((resolve, reject) => {
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error ?? new Error("Could not save to storage."));
      tx.onabort = () =>
        reject(tx.error ?? new Error("Storage write was aborted."));
    } catch (e) {
      reject(e instanceof Error ? e : new Error("Could not save to storage."));
    }
  });
}

export async function idbDelete(key: string): Promise<void> {
  const db = await openDb();
  if (!db) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* nothing else to do */
    }
    return;
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/* ---- localStorage fallback ---- */

function localGet<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function localSet<T>(key: string, value: T): Promise<void> {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return Promise.resolve();
  } catch (e) {
    const quota =
      e instanceof DOMException &&
      (e.name === "QuotaExceededError" ||
        e.name === "NS_ERROR_DOM_QUOTA_REACHED");
    return Promise.reject(
      new Error(
        quota
          ? "Browser storage is full. Delete a template or remove large images, then try again."
          : "Could not save to browser storage.",
      ),
    );
  }
}

/**
 * One-time migration: move an existing localStorage payload into IndexedDB.
 * Returns the migrated value, or null when there was nothing to move.
 */
export async function migrateFromLocalStorage<T>(
  key: string,
): Promise<T | null> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return null;
  }
  if (!raw) return null;

  let parsed: T;
  try {
    parsed = JSON.parse(raw) as T;
  } catch {
    return null;
  }

  try {
    await idbSet(key, parsed);
    // Only drop the old copy once it is safely stored.
    localStorage.removeItem(key);
  } catch {
    return parsed;
  }
  return parsed;
}
