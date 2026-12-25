import { watch, type Ref } from 'vue';
import { logger } from '@/utils/logger';

const PREFIX = 'last-orders:';

/** Reads a saved value, falling back when storage is empty, blocked or corrupt. */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch (err) {
    logger.warn(`Couldn't read ${key}`, err);
    return fallback;
  }
}

/** Keeps a ref saved to this device. Device-local on purpose: never synced. */
export function persist<T>(key: string, source: Ref<T>): void {
  watch(
    source,
    (value) => {
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
      } catch (err) {
        logger.warn(`Couldn't save ${key}`, err);
      }
    },
    { deep: true },
  );
}

/** Wipes every saved prototype value on this device. */
export function clearAll(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch (err) {
    logger.warn("Couldn't clear saved data", err);
  }
}
