import {useEffect, useRef} from "react";
import {useTheme} from "@/hooks/useTheme";

interface RecaptchaApi {
    ready: (cb: () => void) => void;
    render: (el: HTMLElement, options: { sitekey: string; theme: "light" | "dark" }) => number;
    reset: (id?: number) => void;
}

declare global {
    interface Window {
        grecaptcha?: RecaptchaApi;
    }
}

const SCRIPT_SRC = "https://www.google.com/recaptcha/api.js?render=explicit";

const loadScript = () =>
    new Promise<RecaptchaApi>((resolve, reject) => {
        const ready = () => window.grecaptcha!.ready(() => resolve(window.grecaptcha!));
        if (window.grecaptcha?.render) return ready();
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
        const script = existing ?? Object.assign(document.createElement("script"), {src: SCRIPT_SRC, async: true});
        script.addEventListener("load", ready);
        script.addEventListener("error", () => reject(new Error("reCAPTCHA failed to load")));
        if (!existing) document.head.append(script);
    });

/**
 * The reCAPTCHA v2 checkbox. With VITE_RECAPTCHA_SITE_KEY set it renders the widget, which adds a
 * "g-recaptcha-response" field to the surrounding form for the backend to verify.
 */
export const Recaptcha = () => {
    const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
    const {theme} = useTheme();
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = box.current;
        if (!siteKey || !element) return;
        let cancelled = false;
        loadScript()
            .then((api) => {
                if (!cancelled) api.render(element, {sitekey: siteKey, theme});
            })
            .catch(() => {
                element.textContent = "The spam check could not load. Reload the page and try again.";
            });
        return () => {
            cancelled = true;
            element.replaceChildren();
        };
    }, [siteKey, theme]);

    if (!siteKey) return <div className="captcha-slot">[Spam check widget goes here]</div>;
    return <div ref={box}/>;
};
