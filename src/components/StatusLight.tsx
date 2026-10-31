import type {NodeStatus} from "@/hooks/useStatus";

/**
 * A round LED followed by its state as text, so the state never depends on colour.
 * Up is a filled circle, degraded a half-filled one, down a ringed cross, unknown an empty ring.
 */
export const StatusLight = ({status, hideText = false}: { status: NodeStatus; hideText?: boolean }) => (
    <span className={`status ${status}`}>
        <span className="light" aria-hidden="true"/>
        <span className={hideText ? "sr-only" : "status-text"}>{status}</span>
    </span>
);
