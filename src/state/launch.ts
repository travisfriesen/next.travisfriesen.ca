import {useSyncExternalStore} from "react";

/** One rocket per page. The console and the rocket button share this. */
let launched = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const setLaunched = (v: boolean) => {
    if (launched === v) return;
    launched = v;
    emit();
};

export const useLaunched = () => useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => launched,
    () => false,
);
