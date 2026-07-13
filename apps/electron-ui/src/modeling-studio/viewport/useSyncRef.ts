import { useEffect, useRef } from "react";

/** Keeps a ref aligned with the latest render value without boilerplate useEffects. */
export function useSyncRef<T>(value: T): React.MutableRefObject<T> {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}
