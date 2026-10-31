import {useEffect, useState} from "react";
import {useSearchParams} from "react-router";
import {z} from "zod";
import {homelab} from "@/content";
import {statuses, type Status} from "@/content/schemas";

export type NodeStatus = Status | "unknown";
export type Scenario = keyof typeof homelab.sample;

/** What a live status endpoint must return. Keys are the "statusKey" of each node in content/homelab.json. */
const liveSchema = z.object({statuses: z.record(z.string(), z.enum(statuses))});

const POLL_MS = 60_000;
const STORAGE_KEY = "status-scenario";

const parseScenario = (value: string | null): Scenario | undefined =>
    value && value in homelab.sample ? (value as Scenario) : undefined;

const storedScenario = () => {
    try {
        return parseScenario(sessionStorage.getItem(STORAGE_KEY));
    } catch {
        return undefined;
    }
};

const worst = (values: NodeStatus[]): NodeStatus => {
    for (const level of ["down", "degraded", "unknown"] as const) {
        if (values.includes(level)) return level;
    }
    return "up";
};

export interface StatusResult {
    /** Status of every node, by node id. */
    nodes: Record<string, NodeStatus>;
    overall: NodeStatus;
    summary: string;
    source: "sample" | "live";
    /** True when the last poll of the live endpoint failed. */
    stale: boolean;
}

/**
 * Node status for the homelab. Without VITE_STATUS_URL this returns the sample data in
 * content/homelab.json, which can be switched with ?status=allUp|mixed|incident.
 * With VITE_STATUS_URL set it polls that endpoint (see the README for the response shape).
 * The ?status= switch always wins, so live setups can still preview each state.
 */
export const useStatus = (): StatusResult => {
    const [params] = useSearchParams();
    const requested = parseScenario(params.get("status"));
    const url = import.meta.env.VITE_STATUS_URL;
    const useLive = !!url && !requested;
    const [live, setLive] = useState<{statuses: Record<string, Status>; stale: boolean} | null>(null);

    useEffect(() => {
        // Remember the switch, because links in the rack drop the query string.
        if (!requested) return;
        try {
            sessionStorage.setItem(STORAGE_KEY, requested);
        } catch {
            // Storage can be blocked; the switch then only lasts for this page.
        }
    }, [requested]);

    useEffect(() => {
        if (!useLive) return;
        let stopped = false;

        const poll = async () => {
            try {
                const response = await fetch(url, {cache: "no-store"});
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const body = liveSchema.parse(await response.json());
                if (!stopped) setLive({statuses: body.statuses, stale: false});
            } catch {
                if (!stopped) setLive((previous) => ({statuses: previous?.statuses ?? {}, stale: true}));
            }
        };

        void poll();
        const timer = setInterval(poll, POLL_MS);
        return () => {
            stopped = true;
            clearInterval(timer);
        };
    }, [url, useLive]);

    const scenario = requested ?? (useLive ? undefined : storedScenario()) ?? "allUp";
    const sample = homelab.sample[scenario];

    const nodes = Object.fromEntries(
        homelab.nodes.map((node): [string, NodeStatus] => [
            node.id,
            useLive ? (live?.statuses[node.statusKey] ?? "unknown") : (sample[node.id] ?? "up"),
        ]),
    );
    const values = Object.values(nodes);
    const upCount = values.filter((value) => value === "up").length;

    return {
        nodes,
        overall: worst(values),
        summary: `${upCount} of ${values.length} systems up`,
        source: useLive ? "live" : "sample",
        stale: useLive && (live?.stale ?? false),
    };
};
