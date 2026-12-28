// The browser's memory, which may be blocked, full or damaged.
// `clean` is given null when nothing is stored, and undefined when it cannot be read.
export function readJson<T>(key: string, clean: (value: unknown) => T): T {
  let value: unknown;
  try {
    value = JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {}
  return clean(value);
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Plain words, in either memory: null when nothing is there or it cannot be read.
type Area = "localStorage" | "sessionStorage";
export function readText(area: Area, key: string): string | null {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

// null forgets it
export function writeText(area: Area, key: string, value: string | null): void {
  try {
    if (value === null) window[area].removeItem(key);
    else window[area].setItem(key, value);
  } catch {}
}
