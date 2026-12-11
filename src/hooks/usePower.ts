import {useSyncExternalStore} from "react";
import {devices} from "@/rack";

/** Which servers in the rack have been switched off. Lasts until the page reloads. */
let off: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

const set = (next: Set<string>) => {
    off = next;
    listeners.forEach((notify) => notify());
};

const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => listeners.delete(notify);
};

/** Every server a visitor can switch: the top-level slabs and the ones in each flyout. */
export const allServerPaths = [
    ...devices.map((device) => device.to),
    ...devices.flatMap((device) => device.group?.servers.map((server) => server.path) ?? []),
];

export const toggleServer = (path: string) => {
    const next = new Set(off);
    if (!next.delete(path)) next.add(path);
    set(next);
};

export const setAllPower = (on: boolean) => set(on ? new Set() : new Set(allServerPaths));

export const usePower = () => useSyncExternalStore(subscribe, () => off, () => off);
