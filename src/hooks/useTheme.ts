import {useSyncExternalStore} from "react";

export type Theme = "light" | "dark";

const subscribe = (notify: () => void) => {
    const observer = new MutationObserver(notify);
    observer.observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});
    return () => observer.disconnect();
};

const read = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export const useTheme = () => {
    const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);

    const setTheme = (next: Theme) => {
        document.documentElement.dataset.theme = next;
        try {
            localStorage.setItem("theme", next);
        } catch {
            // Storage can be blocked; the theme still applies for this visit.
        }
    };

    return {theme, toggle: () => setTheme(theme === "dark" ? "light" : "dark")};
};
