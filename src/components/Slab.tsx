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
}

export const Chevron = () => (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 2l5 5-5 5"/>
    </svg>
);

export const Leds = ({status}: { status?: "up" | "degraded" | "down" | "unknown" }) => (
    <span className="leds" aria-hidden="true">
        <span className={`led ${status ?? ""}`}/>
        <span className={`led ${status ?? ""}`}/>
    </span>
);

export const Slab = ({to, name, subtitle, accent, state, trailing}: SlabProps) => (
    <Link
        to={to}
        className={`slab acc-${accent}${state ? ` ${state}` : ""}`}
        aria-current={state === "on" ? "page" : undefined}
    >
        <span>
            <span className="slab-name">{name}</span>
            {subtitle && <span className="slab-role">{subtitle}</span>}
        </span>
        {trailing}
    </Link>
);
