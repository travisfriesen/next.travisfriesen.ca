import {Changelog} from "@/components/Changelog";
import {Panel} from "@/components/Panel";
import {StatusLight} from "@/components/StatusLight";
import {Topology} from "@/components/Topology";
import {changelogFor, homelab} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {useStatus} from "@/hooks/useStatus";

export const HomelabPage = () => {
    useDocumentTitle("Homelab");
    const status = useStatus();

    return (
        <Panel file="content/homelab.json">
            <h2>homelab</h2>
            <p className="sub">A Proxmox cluster at home, with Kubernetes on top.</p>
            <div className="prose">
                <p>Three control-plane nodes and five workers run Cilium, MetalLB and Flux. CI runs on Forgejo with short-lived Vault tokens, and the infrastructure is described in OpenTofu and Ansible.</p>
            </div>

            <h3>Infrastructure</h3>
            <div className="summary" aria-live="polite">
                <StatusLight status={status.overall} hideText/>
                <strong>{status.summary}</strong>
                <span className="note">
                    {status.source === "sample"
                        ? "Sample data until the live feed is connected."
                        : status.stale ? "Live feed unreachable. Showing the last known state." : "Live data."}
                </span>
            </div>

            <Topology lab={homelab} nodes={status.nodes}/>

            <ul className="legend" aria-label="Legend">
                {(["up", "degraded", "down", "unknown"] as const).map((state) => (
                    <li key={state}><StatusLight status={state}/></li>
                ))}
            </ul>

            <Changelog entries={changelogFor("homelab")}/>
        </Panel>
    );
};
