import {useState} from "react";
import {useNavigate} from "react-router";
import {profile, skills} from "@/content";

interface Line {text: string; color: string}

const reply: Record<string, () => string> = {
    help: () => "about · work · projects · blog · stack · ping · oracle · clear",
    about: () => profile.data.intro,
    stack: () => skills.map((s) => `${s.data.title}: ${s.data.items.slice(0, 4).join(", ")}`).join("\n"),
    oracle: () => "The oracle says: your build will pass on the second try.",
    sudo: () => "Nice try. This floor is laid in stone.",
    ping: () => "PONG from the edge of the map. Round trip: about 2.6 light-seconds.",
};

/** A tiny command line. Commands that name a page navigate to it. */
export const Console = ({onCommand}: {onCommand?: (cmd: string) => string | undefined}) => {
    const navigate = useNavigate();
    const [cmd, setCmd] = useState("");
    const [log, setLog] = useState<Line[]>([{text: "Tesserae console. Type help, or press a chip.", color: "var(--mute)"}]);

    const run = (raw: string) => {
        const c = raw.trim().toLowerCase();
        if (!c) return;
        setCmd("");
        if (c === "clear") return setLog([]);
        if (c === "work" || c === "projects" || c === "blog") return void navigate(`/${c}`);
        const extra = onCommand?.(c);
        const out = extra ?? reply[c]?.();
        setLog((l) => [...l, {text: `tf › ${c}`, color: "var(--verdigris)"},
            out ? {text: out, color: "var(--ink)"} : {text: `Unknown command: ${c}. Try help.`, color: "var(--terracotta)"}].slice(-8));
    };

    return (
        <div className="console">
            <p className="mute">Or ask the console. Try help.</p>
            <div className="log" aria-live="polite">
                {log.map((l, i) => <div key={i} style={{color: l.color}}>{l.text}</div>)}
            </div>
            <div className="prompt">
                <span style={{color: "var(--verdigris)"}}>tf ›</span>
                <input aria-label="Console command" value={cmd} autoComplete="off" spellCheck={false}
                       onChange={(e) => setCmd(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); run(cmd); } }}/>
                <span className="caret" aria-hidden="true" style={{width: 10, height: 20, background: "var(--gold)"}}/>
            </div>
            <div className="tags">
                {["help", "about", "stack", "oracle"].map((c) => <button key={c} type="button" className="chip" onClick={() => run(c)}>{c}</button>)}
            </div>
        </div>
    );
};
