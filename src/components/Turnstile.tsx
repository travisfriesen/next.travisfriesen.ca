import {useEffect, useRef} from "react";

interface TurnstileApi {
    render: (el: HTMLElement, options: { sitekey: string }) => string;
    remove: (widgetId: string) => void;
}

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

const loadScript = () =>
    new Promise<void>((resolve, reject) => {
        if (window.turnstile) return resolve();
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
        const script = existing ?? Object.assign(document.createElement("script"), {src: SCRIPT_SRC, async: true});
        script.addEventListener("load", () => resolve());
        script.addEventListener("error", () => reject(new Error("Turnstile failed to load")));
        if (!existing) document.head.append(script);
    });

/**
 * The Cloudflare Turnstile slot. With VITE_TURNSTILE_SITE_KEY set it renders the widget, which adds a
 * "cf-turnstile-response" field to the surrounding form. Without a key it shows a placeholder.
 */
export const Turnstile = () => {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!siteKey || !box.current) return;
        const element = box.current;
        let widgetId: string | undefined;
        let cancelled = false;

        loadScript()
            .then(() => {
                if (!cancelled && window.turnstile) widgetId = window.turnstile.render(element, {sitekey: siteKey});
            })
            .catch(() => {
                element.textContent = "The spam check could not load. Reload the page and try again.";
            });

        return () => {
            cancelled = true;
            if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
        };
    }, [siteKey]);

    if (!siteKey) return <div className="turnstile turnstile-slot">[Spam check widget goes here]</div>;
    return <div className="turnstile" ref={box}/>;
};
