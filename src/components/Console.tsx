import {useRef, useState} from "react";
import {useNavigate} from "react-router";
import {homelab, profile, skills} from "@/content";
import {setLaunched} from "@/state/launch";

interface Line {text: string; color: string}

const pad = (cols: string[][], gap = 2) => {
    const widths = cols[0]!.map((_, i) => Math.max(...cols.map((r) => (r[i] ?? "").length)));
    return cols.map((r) => r.map((c, i) => c.padEnd(widths[i]! + gap)).join("").trimEnd()).join("\n");
};

const compute = homelab.nodes.filter((n) => n.zone === "compute");
const controlPlane = compute.filter((n) => n.id.startsWith("cp-")).length;
const workers = compute.length - controlPlane;

const kubectl = (args: string) => {
    if (args === "get nodes" || args === "get no") {
        return pad([["NAME", "STATUS", "ROLES"], ...compute.map((n) => [n.label, "Ready", n.id.startsWith("cp-") ? "control-plane" : "worker"])]);
    }
    return "Try: kubectl get nodes";
};

const flux = (args: string) =>
    args === "get kustomizations" || args === "get ks"
        ? pad([["NAME", "SUSPENDED", "READY", "MESSAGE"], ["flux-system", "False", "True", "Applied revision: main"], ["apps", "False", "True", "Applied revision: main"]])
        : "Try: flux get kustomizations";

const fetchOut = () => {
    const art = ["  _____  ", " |#####| ", " |# * #| ", " |#####| ", "  -----  "];
    const info = [
        "travis@olympus",
        "--------------",
        "OS: Debian",
        "Host: Proxmox VE",
        `Cluster: ${controlPlane} control-plane, ${workers} workers`,
        "Network: Cilium, MetalLB",
        "Gateway: OPNsense",
        "GitOps: Flux",
        "Shell: tf",
    ];
    return info.map((line, i) => `${(art[i] ?? "").padEnd(11)}${line}`).join("\n");
};

const commands: Record<string, () => string> = {
    help: () => "about · work · projects · blog · stack · ls · whoami · kubectl · flux · git · fj · fastfetch · ping · oracle · scan · launch · clear",
    about: () => profile.data.intro,
    whoami: () => `${profile.data.name}: ${profile.data.role}`,
    ls: () => "work/  projects/  blog/  contact",
    stack: () => skills.map((s) => `${s.data.title}: ${s.data.items.slice(0, 4).join(", ")}`).join("\n"),
    oracle: () => "The oracle says: your build will pass on the third try.",
    sudo: () => "Nice try. This floor is laid in stone.",
    ping: () => "PONG from the edge of the map. Round trip: about 2.6 light-seconds.",
    scan: () => "Scanning margins: one rocket, assorted satellites, at least one visitor. Click the rocket.",
    "git status": () => "On branch main\nnothing to commit, working tree clean",
    "git log": () => `${__GIT_HASH__} (HEAD -> main) Laid tile by tile, ${__BUILD_DATE__}`,
    git: () => "Try: git status, git log",
    fj: () => "fj: the Forgejo CLI. Try: fj repo list",
    "fj repo list": () => "travisfriesen.ca",
    kubectl: () => "Try: kubectl get nodes",
    flux: () => "Try: flux get kustomizations",
    fastfetch: fetchOut,
    neofetch: fetchOut,
};

/** A tiny command line. Page names navigate; the homelab commands print what the cluster looks like. */
export const Console = () => {
    const navigate = useNavigate();
    const [cmd, setCmd] = useState("");
    const [pos, setPos] = useState(0);
    const [focused, setFocused] = useState(false);
    const [log, setLog] = useState<Line[]>([{text: "Tesserae console. Type help.", color: "var(--mute)"}]);
    const logEl = useRef<HTMLDivElement>(null);

    const say = (lines: Line[]) => {
        setLog((l) => [...l, ...lines].slice(-30));
        requestAnimationFrame(() => logEl.current?.scrollTo(0, logEl.current.scrollHeight));
    };

    const sync = (e: {currentTarget: HTMLInputElement}) => setPos(e.currentTarget.selectionStart ?? e.currentTarget.value.length);

    const run = (raw: string) => {
        const c = raw.trim().toLowerCase().replace(/\s+/g, " ");
        if (!c) return;
        setCmd("");
        setPos(0);
        if (c === "clear") return setLog([]);
        if (c === "work" || c === "projects" || c === "blog") return void navigate(`/${c}`);
        const echo = {text: `travis > ${c}`, color: "var(--verd-text)"};
        if (c === "launch") {
            setLaunched(true);
            return say([echo, {text: "Ignition. Watch the margin.", color: "var(--ink)"}]);
        }
        const [head, ...rest] = c.split(" ");
        const out = commands[c]?.() ?? (head === "kubectl" ? kubectl(rest.join(" ")) : head === "flux" ? flux(rest.join(" ")) : undefined);
        say([echo, out ? {text: out, color: "var(--ink)"} : {text: `Unknown command: ${c}. Try help.`, color: "var(--err-text)"}]);
    };

    return (
        <div className="console">
            <p className="mute">Or ask the console. Try help.</p>
            <div className="log" ref={logEl} aria-live="polite">
                {log.map((l, i) => <div key={i} style={{color: l.color}}>{l.text}</div>)}
            </div>
            <div className="prompt">
                <span style={{color: "var(--verd-text)"}}>travis &gt;</span>
                <div className="field">
                    <div className="mirror" aria-hidden="true">
                        {cmd.slice(0, pos)}<span className="caret" style={{visibility: focused ? "visible" : "hidden"}}/>{cmd.slice(pos)}
                    </div>
                    <input aria-label="Console command" value={cmd} autoComplete="off" spellCheck={false}
                           onChange={(e) => { setCmd(e.target.value); setPos(e.target.selectionStart ?? e.target.value.length); }}
                           onSelect={sync} onKeyUp={sync} onClick={sync}
                           onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                           onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); run(cmd); } }}/>
                </div>
            </div>
        </div>
    );
};
