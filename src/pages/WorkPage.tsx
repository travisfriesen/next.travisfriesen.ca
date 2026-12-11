import {useMemo} from "react";
import {Bullets, SecHead, Tags} from "@/components/ui";
import {fmtWhen, workData, type Role} from "@/content/map";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {useTheme} from "@/hooks/useTheme";
import {clusterName, defaultRole, workMap} from "@/lib/maps";
import {useMaps} from "@/state/maps";

const byStartDesc = (a: Role, b: Role) => (/^\d{4}/.test(a.start) && /^\d{4}/.test(b.start) ? b.start.localeCompare(a.start) : 0);

export const WorkPage = () => {
    useDocumentTitle("Work");
    const {theme} = useTheme();
    const maps = useMaps();
    const m = useMemo(() => workMap(theme), [theme]);
    const ordered = m.stars.map((s) => s.r);
    const sel = workData.roles.find((r) => r.id === maps.sel("work")) ?? defaultRole();
    const filter = maps.filter("work");

    const focus = (r: Role) => {
        const s = m.stars.find((x) => x.r.id === r.id);
        maps.patch("work", {sel: r.id});
        if (s) maps.focusAt("work", (s.x + 0.5) * 16, (s.y + 0.5) * 16, 1.7);
        document.getElementById("wmap")?.focus({preventScroll: true});
    };
    const step = (d: number) => focus(ordered[(ordered.findIndex((r) => r.id === sel.id) + d + ordered.length) % ordered.length]!);
    const pickCluster = (id: string) => {
        maps.patch("work", {filter: id});
        const box = m.clusters.find((c) => c.id === id);
        if (id === "all" || !box) maps.reset("work");
        else maps.frameBox("work", box);
    };

    return (
        <main className="pad page">
            <section aria-label="Selected role">
                <div className="controls">
                    {[{id: "all", name: "Everything"}, ...workData.clusters].map((c) => (
                        <button key={c.id} type="button" className="chip" aria-pressed={filter === c.id} onClick={() => pickCluster(c.id)}>{c.name}</button>
                    ))}
                    <span className="grow"/>
                    <button type="button" className="btn bs" onClick={() => step(-1)}>Previous role</button>
                    <button type="button" className="btn bs" onClick={() => step(1)}>Next role</button>
                </div>
                <p className="status" aria-live="polite">
                    Showing {sel.short ?? sel.title}, {clusterName(sel.cluster)}. Zoom {maps.cam("work").z.toFixed(1)}×.
                </p>
                <div className="g2">
                    <div className="card stack">
                        <p className="mute">{clusterName(sel.cluster)} · {fmtWhen(sel)}{sel.location && ` · ${sel.location}`}</p>
                        <h2 className="px" style={{fontSize: 44, lineHeight: 1, color: "var(--gold)"}}>{sel.title}</h2>
                        <p className="px" style={{fontSize: 22}}>{sel.org}</p>
                        <p>{sel.summary}</p>
                        <Tags items={sel.stack}/>
                    </div>
                    {sel.highlights.length > 0 && (
                        <div className="card stack">
                            <p className="mute">What I did</p>
                            <Bullets items={sel.highlights}/>
                        </div>
                    )}
                </div>
            </section>
            <section aria-labelledby="h-all">
                <SecHead num="Β" title="Every stop, in order" id="h-all" lede="The same stars as a list, cluster by cluster, newest first."/>
                <div className="stack" style={{gap: 48}}>
                    {workData.clusters.map((c) => (
                        <div key={c.id}>
                            <h3 className="px" style={{fontSize: 30, color: "var(--gold)", marginBottom: 16}}>{c.name}</h3>
                            <ol className="timeline">
                                {workData.roles.filter((r) => r.cluster === c.id).sort(byStartDesc).map((r) => (
                                    <li key={r.id}>
                                        <div style={{paddingTop: 24}}>
                                            <p style={{color: "var(--gold)"}}>{fmtWhen(r)}</p>
                                            <p className="mute" style={{marginTop: 4}}>{r.location}</p>
                                        </div>
                                        <article className="card stack" style={{gap: 10}}>
                                            <h4 className="px" style={{fontSize: 30, lineHeight: 1}}>{r.title}</h4>
                                            <p className="mute">{r.org}</p>
                                            <p>{r.summary}</p>
                                            {r.highlights.length > 0 && <Bullets items={r.highlights}/>}
                                            <div className="tags" style={{alignItems: "center"}}>
                                                {r.stack.map((t) => <span className="tag" key={t}>{t}</span>)}
                                                <button type="button" className="btn bs" style={{marginLeft: "auto"}}
                                                        onClick={() => { focus(r); window.scrollTo(0, 0); }}>Find it on the map</button>
                                            </div>
                                        </article>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
};
