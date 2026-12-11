import {useMemo} from "react";
import {Tags, SecHead} from "@/components/ui";
import {projData, type MapProject} from "@/content/map";
import {mdxComponents} from "@/components/mdx";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {useTheme} from "@/hooks/useTheme";
import {projectIcon} from "@/lib/icons";
import {defaultProject, projMap, systemName} from "@/lib/maps";
import {useMaps} from "@/state/maps";

export const statusColor = (s: string) => (s === "Live" || s === "Shipped" ? "var(--verdigris)" : s === "In progress" ? "var(--ochre)" : "var(--mute)");

export const ProjectIcon = ({name}: {name: string}) => (
    <svg width="48" height="48" viewBox="0 0 64 64" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="64" height="64" style={{fill: "var(--grout)"}}/>
        {projectIcon(name).map((c) => <rect key={`${c.x},${c.y}`} x={c.x} y={c.y} width={7} height={7} style={{fill: c.on ? "var(--gold)" : "var(--deep)"}}/>)}
    </svg>
);

const GIT = ["##...##.", "##...##.", ".#...#..", ".##.##..", "..###...", "...#....", "..###...", "..###..."];
const WEB = ["..####..", ".#.##.#.", "#..##..#", "########", "########", "#..##..#", ".#.##.#.", "..####.."];
const linkFor = (p: MapProject, re: RegExp) => p.links.find((l) => re.test(l.label))?.href;

/** A square pixel-icon link. With no URL it stays as a dim, inert slot so the footers line up. */
const IconLink = ({href, label, glyph}: {href?: string; label: string; glyph: string[]}) => {
    const svg = (
        <svg width="24" height="24" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
            {glyph.flatMap((row, y) => [...row].map((c, x) => c === "#" ? <rect key={`${x},${y}`} x={x} y={y} width="1" height="1"/> : null))}
        </svg>
    );
    return href
        ? <a className="iconlink" href={href} aria-label={label} title={label}>{svg}</a>
        : <span className="iconlink off" aria-hidden="true">{svg}</span>;
};

export const ProjectLinks = ({p}: {p: MapProject}) => (
    <p className="links">{p.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</p>
);

export const ProjectsPage = () => {
    useDocumentTitle("Projects");
    const {theme} = useTheme();
    const maps = useMaps();
    const m = useMemo(() => projMap(theme), [theme]);
    const ordered = m.planets.map((x) => x.p);
    const sel = projData.projects.find((p) => p.id === maps.sel("projects")) ?? defaultProject();
    const filter = maps.filter("projects");
    const Body = sel.entry?.Body;

    const focus = (p: MapProject) => {
        const pl = m.planets.find((x) => x.p.id === p.id);
        maps.patch("projects", {sel: p.id});
        if (pl) maps.focusAt("projects", pl.x * 16, pl.y * 16, 1.9);
        document.getElementById("pmap")?.focus({preventScroll: true});
    };
    const step = (d: number) => focus(ordered[(ordered.findIndex((p) => p.id === sel.id) + d + ordered.length) % ordered.length]!);
    const pickSystem = (id: string) => {
        maps.patch("projects", {filter: id});
        const box = m.systems.find((s) => s.id === id);
        if (id === "all" || !box) maps.reset("projects");
        else maps.frameBox("projects", box);
    };

    return (
        <main className="pad page">
            <section aria-label="Selected project">
                <div className="controls">
                    {[{id: "all", name: "Every system"}, ...projData.systems].map((s) => (
                        <button key={s.id} type="button" className="chip" aria-pressed={filter === s.id} onClick={() => pickSystem(s.id)}>{s.name}</button>
                    ))}
                    <span className="grow"/>
                    <button type="button" className="btn bs" onClick={() => step(-1)}>Previous project</button>
                    <button type="button" className="btn bs" onClick={() => step(1)}>Next project</button>
                </div>
                <p className="status" aria-live="polite">Showing {sel.name} in {systemName(sel.system)}. Zoom {maps.cam("projects").z.toFixed(1)}×.</p>
                <div className="g2">
                    <div className="card stack">
                        <p className="mute" style={{display: "flex", alignItems: "center", gap: 10}}>
                            <span className="dot" aria-hidden="true" style={{background: statusColor(sel.status)}}/>
                            {[sel.status, sel.year, systemName(sel.system)].filter(Boolean).join(" · ")}
                        </p>
                        <h2 className="px" style={{fontSize: 44, lineHeight: 1, color: "var(--gold)"}}>{sel.name}</h2>
                        <p>{sel.summary}</p>
                        <Tags items={sel.stack}/>
                        <div style={{marginTop: "auto"}}><ProjectLinks p={sel}/></div>
                    </div>
                    {Body && (
                        <div className="card prose">
                            <p className="mute" style={{marginBottom: 12}}>What I built</p>
                            <Body components={mdxComponents}/>
                        </div>
                    )}
                </div>
            </section>
            <section aria-labelledby="h-allp">
                <SecHead num="β" title="Every project" id="h-allp" lede="The system chips above filter this list too."/>
                <div className="g3">
                    {projData.projects.filter((p) => filter === "all" || p.system === filter).map((p) => (
                        <article key={p.id} className="card stack" style={{gap: 14}}>
                            <div style={{display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12}}>
                                <ProjectIcon name={p.icon}/>
                                <span className="mute" style={{display: "flex", alignItems: "center", gap: 8}}>
                                    <span className="dot" aria-hidden="true" style={{background: statusColor(p.status)}}/>{p.status}
                                </span>
                            </div>
                            <h3 className="cardtitle">{p.name}</h3>
                            <p className="mute">{[p.year, systemName(p.system)].filter(Boolean).join(" · ")}</p>
                            <p>{p.summary}</p>
                            <Tags items={p.stack}/>
                            <div className="cardfoot">
                                <button type="button" className="btn bs" onClick={() => { focus(p); window.scrollTo(0, 0); }}>Find it in orbit</button>
                                <IconLink href={linkFor(p, /source|repo|git/i)} label={`${p.name} source on git`} glyph={GIT}/>
                                <IconLink href={linkFor(p, /^(?!.*(source|repo|git))/i)} label={`${p.name} website`} glyph={WEB}/>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
};
