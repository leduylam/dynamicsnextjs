import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * `false` ở render server + render hydrate đầu tiên, `true` ngay sau đó trên client.
 * Thay cho mẫu `useState(false)` + `useEffect(() => setMounted(true))` (lint
 * react-hooks/set-state-in-effect) — cùng hành vi, không cần effect.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
