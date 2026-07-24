// Resolves which IndexedDB implementation to hand to Dexie. Some browser
// profiles (school/managed Chrome profiles, strict privacy modes) silently
// hang `indexedDB.open()` forever — no error, no success — rather than
// throwing, so a real IndexedDB probe with a timeout is the only reliable
// way to detect it. When that happens we fall back to an in-memory
// IndexedDB polyfill so the app is still usable; data just won't persist
// across reloads in that mode.

export type StorageBackend = {
  indexedDB: IDBFactory;
  IDBKeyRange: typeof IDBKeyRange;
  mode: "real" | "memory";
};

const PROBE_TIMEOUT_MS = 1200;

function probeRealIndexedDB(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve(false);
      return;
    }
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };
    try {
      const req = indexedDB.open("__logbook_probe__");
      req.onsuccess = () => {
        req.result.close();
        indexedDB.deleteDatabase("__logbook_probe__");
        finish(true);
      };
      req.onerror = () => finish(false);
      req.onblocked = () => finish(false);
      setTimeout(() => finish(false), PROBE_TIMEOUT_MS);
    } catch {
      finish(false);
    }
  });
}

let backendPromise: Promise<StorageBackend> | null = null;

export function resolveStorageBackend(): Promise<StorageBackend> {
  if (!backendPromise) {
    backendPromise = (async () => {
      const works = await probeRealIndexedDB();
      if (works) {
        return { indexedDB, IDBKeyRange, mode: "real" as const };
      }
      const fake = await import("fake-indexeddb");
      return { indexedDB: fake.indexedDB, IDBKeyRange: fake.IDBKeyRange, mode: "memory" as const };
    })();
  }
  return backendPromise;
}
