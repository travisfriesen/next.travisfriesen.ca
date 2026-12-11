import type {ReactNode} from "react";
import {Link} from "react-router";
import type {Accent} from "@/content/schemas";

interface SlabProps {
    to: string;
    name: string;
    subtitle?: string;
    accent: Accent;
    /** "on" is the page you are on. "kin" is the group that contains it. */
    state?: "on" | "kin";
    trailing: ReactNode;
    /** Switched off by the visitor. */
    off?: boolean;
}

export const Chevron = () => (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 2l5 5-5 5"/>
    </svg>
);

interface LedsProps {
    status?: "up" | "degraded" | "down" | "unknown";
    off?: boolean;
    /** Makes the lights a hidden power switch. */
    onToggle?: () => void;
}

export const Leds = ({status, off, onToggle}: LedsProps) => {
    const light = `led ${off ? "off" : (status ?? "")}`;
    return (
        <span
            className={`leds${onToggle ? " switch" : ""}`}
            aria-hidden="true"
            onClick={onToggle && ((event) => {
                // The lights sit inside the slab's link, so keep the click from navigating.
                event.preventDefault();
                event.stopPropagation();
                onToggle();
            })}
        >
            <span className={light}/>
            <span className={light}/>
        </span>
    );
};

export const Slab = ({to, name, subtitle, accent, state, trailing, off}: SlabProps) => (
    <Link
        to={to}
        className={`slab acc-${accent}${state ? ` ${state}` : ""}${off ? " off" : ""}`}
        aria-current={state === "on" ? "page" : undefined}
    >
        <span>
            <span className="slab-name">{name}</span>
            {subtitle && <span className="slab-role">{subtitle}</span>}
        </span>
        {trailing}
    </Link>
);
