import {useSyncExternalStore} from "react";

const subscribe = (notify: () => void) => {
    const observer = new MutationObserver(notify);
    observer.observe(document.documentElement, {attributes: true, attributeFilter: ["data-motion"]});
    return () => observer.disconnect();
};

export const useMotion = () => {
    const paused = useSyncExternalStore(subscribe, () => document.documentElement.dataset.motion === "paused", () => false);
    const toggle = () => {
        const next = paused ? "play" : "paused";
        document.documentElement.dataset.motion = next;
        try {
            localStorage.setItem("motion", next);
        } catch {
            // Storage can be blocked; the choice still applies for this visit.
        }
    };
    return {paused, toggle};
};
