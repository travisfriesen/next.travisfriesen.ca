import {useState} from "react";
import {Link} from "react-router";
import {ContactForm} from "@/components/ContactForm";
import {Console} from "@/components/Console";
import {SecHead, Tags} from "@/components/ui";
import {profile, skills} from "@/content";
import {projData} from "@/content/map";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {ProjectIcon, ProjectLinks, statusColor} from "@/pages/ProjectsPage";

const stops = [
    {when: "2023", name: "University of Manitoba", what: "Started computer science and joined the CSSA council."},
    {when: "2025", name: "RBC, quality engineering", what: "Moved 30+ APIs from Jenkins to GitHub Actions."},
    {when: "2025", name: "CSSA president", what: "Took over leading the council and its events."},
    {when: "2026", name: "RBC, software development", what: "Built container platform tooling and a codebase analysis pipeline."},
];
const floor = [["var(--neb3)", 56], ["var(--neb2)", 67], ["var(--night2)", 78], ["var(--deep)", 89], ["var(--abyss)", 100]] as const;

export const HomePage = () => {
    useDocumentTitle();
    const [lit, setLit] = useState(-1);
    const tiers = [...skills].sort((a, b) => b.data.order - a.data.order);

    const walk = () => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setLit(3);
        setLit(-1);
        stops.forEach((_, i) => window.setTimeout(() => setLit(i), 420 * (i + 1)));
    };

    return (
        <main className="pad page home">
            <section id="about" aria-labelledby="h-about">
                <SecHead num="Α" title="About" id="h-about" lede={profile.data.intro}/>
                <div className="g3">
                    <div className="card"><p className="mute">Studying</p>
                        <p className="px" style={{margin: "8px 0 0", fontSize: 30, lineHeight: 1.1}}>Computer science</p>
                        <p style={{marginTop: 12}}>At the University of Manitoba, with a philosophy minor. President of the Computer Science Students Association.</p></div>
                    <div className="card"><p className="mute">Running</p>
                        <p className="px" style={{margin: "8px 0 0", fontSize: 30, lineHeight: 1.1}}>Olympus homelab</p>
                        <p style={{marginTop: 12}}>A high-availability Kubernetes cluster kept in step with Git, with a live portal at <a href="https://infrastructure.travisfriesen.ca">infrastructure.travisfriesen.ca</a>.</p></div>
                    <div className="card"><p className="mute">Building</p>
                        <p className="px" style={{margin: "8px 0 0", fontSize: 30, lineHeight: 1.1}}>TessellatePOS</p>
                        <p style={{marginTop: 12}}>A modular point-of-sale platform with a shared SDK across web, mobile and backend.</p></div>
                </div>
            </section>

            <section id="work" aria-labelledby="h-work">
                <SecHead num="Β" title="Selected work" id="h-work"/>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 16, margin: "-20px 0 32px"}}>
                    <p className="mute" style={{maxWidth: "64ch"}}>Each project gets its own tile icon on the same 8 × 8 grid.</p>
                    <Link to="/projects" style={{minHeight: 44, display: "inline-flex", alignItems: "center"}}>See every project on the orrery</Link>
                </div>
                <div className="g3">
                    {projData.projects.slice(0, 6).map((p) => (
                        <article key={p.id} className="card stack" style={{gap: 14}}>
                            <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                                <ProjectIcon name={p.icon}/>
                                <span className="mute" style={{display: "flex", alignItems: "center", gap: 8}}>
                                    <span className="dot" aria-hidden="true" style={{background: statusColor(p.status)}}/>{p.status}
                                </span>
                            </div>
                            <h3 className="cardtitle">{p.name}</h3>
                            <p>{p.summary}</p>
                            <Tags items={p.stack}/>
                            <div style={{marginTop: "auto"}}><ProjectLinks p={p}/></div>
                        </article>
                    ))}
                </div>
            </section>

            <section id="toolkit" aria-labelledby="h-toolkit">
                <SecHead num="Γ" title="Toolkit" id="h-toolkit" lede="Laid like a floor: the foundation at the bottom, specialities on top."/>
                <div className="floor">
                    {tiers.map((s, i) => (
                        <div key={s.slug} className="tile" style={{width: `${floor[i % floor.length]![1]}%`, backgroundColor: floor[i % floor.length]![0]}}>
                            <span>{s.data.title}</span><span>{s.data.items.join(" · ")}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section id="path" aria-labelledby="h-path">
                <SecHead num="Δ" title="The path so far" id="h-path"/>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 16, margin: "-20px 0 32px"}}>
                    <p className="mute" style={{maxWidth: "64ch"}}>Four stops, in order. Press the button to walk it.</p>
                    <Link to="/work" style={{minHeight: 44, display: "inline-flex", alignItems: "center"}}>See the full work history</Link>
                </div>
                <ol className="g4" style={{listStyle: "none", padding: 0}}>
                    {stops.map((s, i) => (
                        <li key={s.name} className="card stack">
                            <div className="tile" aria-hidden="true" style={{width: 48, height: 48, backgroundColor: i <= lit ? "var(--gold)" : "var(--deep)"}}/>
                            <p className="mute">{s.when}</p>
                            <p className="px" style={{fontSize: 22, lineHeight: 1.1}}>{s.name}</p>
                            <p>{s.what}</p>
                        </li>
                    ))}
                </ol>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "center", gap: 24, marginTop: 32}}>
                    <button type="button" className="btn bs" onClick={walk}>Walk the path</button>
                    <p className="mute" aria-live="polite">{lit < 0 ? "Not started." : lit >= 3 ? "Arrived: now." : `At stop ${lit + 1} of 4: ${stops[lit]!.name}.`}</p>
                </div>
            </section>

            <section id="contact" aria-labelledby="h-contact" style={{paddingBottom: 88}}>
                <SecHead num="Ε" title="Say hello" id="h-contact" lede="Send a note through the form. If you haven't heard back in a few days, a follow-up is welcome."/>
                <div className="g2">
                    <ContactForm/>
                    <Console/>
                </div>
            </section>
        </main>
    );
};
