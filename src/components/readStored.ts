// Migrate each browser preference on first use, before the component reads it.
export function readStored(storage: Storage, key: string) {
  const current = storage.getItem(key);
  if (current !== null) return current;

  const legacy = key === "mewoghaser-kie:theme"
    ? "jtl-theme"
    : key.replace(/^mewoghaser-kie:/, "tobego:");
  const value = storage.getItem(legacy);
  if (value !== null && legacy !== key) {
    try {
      storage.setItem(key, value);
      storage.removeItem(legacy);
    } catch {
      // The old value is still usable if storage is full.
    }
  }
  return value;
}
