import {StatusLight} from "@/components/StatusLight";
import type {Homelab} from "@/content/schemas";
import type {NodeStatus} from "@/hooks/useStatus";

const HEIGHT = 70;
const SPREAD = 30;

/** Wider columns for zones that hold several nodes. */
const weight = (count: number) => (count > 2 ? 300 : 130);

export const Topology = ({lab, nodes}: { lab: Homelab; nodes: Record<string, NodeStatus> }) => {
    const zones = lab.zones.map((zone) => ({zone, members: lab.nodes.filter((node) => node.zone === zone.id)}));
    const weights = zones.map(({members}) => weight(members.length));
    const total = weights.reduce((sum, w) => sum + w, 0);
    const centres = weights.map((w, i) => weights.slice(0, i).reduce((sum, v) => sum + v, 0) + w / 2);

    const cables = zones.flatMap(({zone}, i) => {
        if (!lab.links.some((link) => link.to === zone.id)) return [];
        const start = total / 2 + (i - (zones.length - 1) / 2) * SPREAD;
        const d = `M${start} 0 V${HEIGHT / 2 - 5} H${centres[i]} V${HEIGHT}`;
        return [{id: zone.id, d, colour: `var(--color-${zone.accent})`}];
    });

    return (
        <div className="topology">
            <div className="topo-top">
                <div className="pill">internet</div>
                <svg aria-hidden="true" width="12" height="30" viewBox="0 0 12 30">
                    <path d="M6 0 V30" className="cable-edge" strokeWidth="10"/>
                    <path d="M6 0 V30" className="cable-core" strokeWidth="5"/>
                </svg>
                <div className="card gateway">
                    <p className="card-name mono">{lab.gateway.label}</p>
                    <p className="card-note">{lab.gateway.note}</p>
                </div>
            </div>

            <svg className="cables" aria-hidden="true" viewBox={`0 0 ${total} ${HEIGHT}`} fill="none" strokeLinejoin="round">
                {cables.map((cable) => <path key={`e-${cable.id}`} d={cable.d} className="cable-edge" strokeWidth="10"/>)}
                {cables.map((cable) => <path key={cable.id} d={cable.d} stroke={cable.colour} strokeWidth="5"/>)}
            </svg>

            <div className="zones" style={{gridTemplateColumns: weights.map((w) => `${w}fr`).join(" ")}}>
                {zones.map(({zone, members}) => (
                    <section
                        className={`zone card zone-${zone.accent}`}
                        key={zone.id}
                        aria-label={`${zone.label}, ${zone.vlan}`}
                        style={{["--cable-colour" as string]: `var(--color-${zone.accent})`}}
                    >
                        <p className="card-name mono">{zone.label}</p>
                        <p className="zone-vlan mono">{zone.vlan}</p>
                        <p className="card-note">{zone.note}</p>
                        <ul className={`nodes${members.length > 2 ? " grid" : ""}`}>
                            {members.map((node) => (
                                <li className="node" key={node.id}>
                                    <span className="mono">{node.label}</span>
                                    <StatusLight status={nodes[node.id] ?? "unknown"}/>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
};
