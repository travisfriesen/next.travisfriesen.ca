import type {ReactNode} from "react";
import {useLocation} from "react-router";
import {deviceFor, unitLabel} from "@/rack";

interface PanelProps {
    /** The fake file path shown in the coloured strip at the top. */
    file: string;
    children: ReactNode;
}

export const Panel = ({file, children}: PanelProps) => {
    const device = deviceFor(useLocation().pathname);

    return (
        <main id="main" className={`panel acc-${device?.accent ?? "orange"}`}>
            <span className="file">{file}</span>
            {children}
            {device && <p className="pos">{unitLabel(device)}</p>}
        </main>
    );
};
