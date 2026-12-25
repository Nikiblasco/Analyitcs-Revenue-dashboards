import { useCallback, useState } from "react";

/*
 * State that survives leaving a page and coming back: the chosen period,
 * search text, filters. Kept in memory only, so it is gone after a reload,
 * and cleared at log out.
 */
const memory = new Map<string, unknown>();

export function clearPageState() {
  memory.clear();
}

export function usePageState<T>(
  key: string,
  initial: T,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() =>
    memory.has(key) ? (memory.get(key) as T) : initial,
  );

  const update = useCallback(
    (next: T) => {
      memory.set(key, next);
      setValue(next);
    },
    [key],
  );

  return [value, update];
}
