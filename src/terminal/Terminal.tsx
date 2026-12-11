import {useEffect, useRef, useState, type KeyboardEvent} from "react";
import {useNavigate} from "react-router";
import {setAllPower} from "@/hooks/usePower";
import {useTheme} from "@/hooks/useTheme";
import {plain, segs, type Out} from "@/terminal/ascii";
import {bannerLines, complete, run} from "@/terminal/commands";

interface Line {
    out: Out;
    echo?: boolean;
}

/** Characters per line: about 9px each at 15px, up to 80, with room for the padding. */
const columns = () => Math.max(34, Math.min(80, Math.floor((window.innerWidth - 48) / 9)));

const promptFor = (cwd: string) => `visitor@travisfriesen.ca:~${cwd ? `/${cwd}` : ""}$`;

/** A joke terminal that covers the whole site. Reached by clicking the brand three times. */
export const Terminal = ({onExit}: {onExit: () => void}) => {
    const navigate = useNavigate();
    const {toggle} = useTheme();
    const [cwd, setCwd] = useState("");
    const [lines, setLines] = useState<Line[]>(() => bannerLines.map((out) => ({out})));
    const [input, setInput] = useState("");
    const history = useRef<string[]>([]);
    const recall = useRef(-1);
    const field = useRef<HTMLInputElement>(null);
    const screen = useRef<HTMLDivElement>(null);

    useEffect(() => {
        field.current?.focus();
    }, []);

    useEffect(() => {
        screen.current?.scrollTo({top: screen.current.scrollHeight});
    }, [lines]);

    const submit = () => {
        const command = input.trim();
        const result = run(command, cwd, columns());
        if (command) history.current.push(command);
        recall.current = -1;
        setInput("");

        const echo: Line = {out: `${promptFor(cwd)} ${command}`, echo: true};
        setLines((previous) => result.effect?.type === "clear" ? [] : [...previous, echo, ...result.out.map((out) => ({out}))]);
        if (result.cwd !== undefined) setCwd(result.cwd);

        const {effect} = result;
        if (effect?.type === "exit") onExit();
        if (effect?.type === "theme") toggle();
        if (effect?.type === "power") setAllPower(effect.on);
        if (effect?.type === "browse") {
            onExit();
            void navigate(effect.path);
        }
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") submit();
        else if (event.ctrlKey && event.key === "d") onExit();
        else if (event.ctrlKey && event.key === "c") {
            event.preventDefault();
            setLines((previous) => [...previous, {out: `${promptFor(cwd)} ${input}^C`, echo: true}]);
            setInput("");
        } else if (event.key === "Tab") {
            event.preventDefault();
            const {line, options} = complete(input, cwd);
            setInput(line);
            if (options.length) setLines((previous) => [...previous, {out: `${promptFor(cwd)} ${input}`, echo: true}, {out: options.join("  ")}]);
        }
        else if (event.ctrlKey && event.key === "l") {
            event.preventDefault();
            setLines([]);
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            const past = history.current;
            const step = event.key === "ArrowUp" ? 1 : -1;
            const next = Math.min(past.length - 1, Math.max(-1, recall.current + step));
            recall.current = next;
            setInput(next === -1 ? "" : past[past.length - 1 - next]);
        }
    };

    return (
        <div className="term" role="dialog" aria-modal="true" aria-label="Terminal" onClick={() => field.current?.focus()}>
            <div className="term-screen" ref={screen}>
                {lines.map((line, i) => (
                    <div key={i} className={line.echo ? "term-echo" : undefined}>
                        {segs(line.out).map((seg, j) => <span key={j} className={seg.c && `t-${seg.c}`}>{seg.t}</span>)}
                        {plain(line.out) === "" ? "\u00a0" : null}
                    </div>
                ))}
                <label className="term-row">
                    <span className="term-prompt">{promptFor(cwd)}</span>
                    <input
                        ref={field}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={onKeyDown}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoComplete="off"
                        autoCorrect="off"
                        aria-label="Command"
                    />
                </label>
            </div>
        </div>
    );
};
