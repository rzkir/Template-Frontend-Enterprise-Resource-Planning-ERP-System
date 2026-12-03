type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();

export function readCache(key: string) {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeCache(key: string, value: string) {
  window.localStorage.setItem(key, value);
  listeners.get(key)?.forEach((listener) => listener());
}

export function removeCache(key: string) {
  window.localStorage.removeItem(key);
  listeners.get(key)?.forEach((listener) => listener());
}

export function subscribeCache(key: string, listener: Listener) {
  const bucket = listeners.get(key) ?? new Set<Listener>();
  bucket.add(listener);
  listeners.set(key, bucket);
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    bucket.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
