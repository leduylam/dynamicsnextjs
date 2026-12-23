import { useMounted } from './use-mounted';

export function useSsrCompatible<T>(newValue: T, initialValue: T) {
  return useMounted() ? newValue : initialValue;
}
