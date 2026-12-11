import {useState} from "react";
import {Link} from "react-router";
import {ContactForm} from "@/components/ContactForm";
import {Console} from "@/components/Console";
import {HomeIntro} from "@/components/Hero";
import {SecHead, Tags} from "@/components/ui";
import {profile, skills} from "@/content";
import {site} from "@/content/site";
import {projData} from "@/content/map";
import {motionPaused} from "@/lib/motion";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {ProjectIcon, ProjectLinks, statusColor} from "@/pages/ProjectsPage";

const stops = site.path.stops;
const floor = [["var(--neb3)", 56], ["var(--neb2)", 67], ["var(--night2)", 78], ["var(--deep)", 89], ["var(--abyss)", 100]] as const;

export const HomePage = () => {
    useDocumentTitle();
    const [lit, setLit] = useState(-1);
    const tiers = [...skills].sort((a, b) => b.data.order - a.data.order);

    const walk = () => {
        if (motionPaused()) return setLit(stops.length - 1);
        setLit(-1);
        stops.forEach((_, i) => window.setTimeout(() => setLit(i), 420 * (i + 1)));
    };

    return (
        <main className="pad page home">
            <section className="home-intro-m" aria-label="Introduction"><HomeIntro/></section>
            <section id="about" aria-labelledby="h-about">
                <SecHead num="α" title={site.about.title} id="h-about" lede={profile.data.intro}/>
                <div className="g3">
                    {site.about.cards.map((c) => (
                        <div key={c.title} className="card"><p className="mute">{c.label}</p>
                            <p className="px" style={{margin: "8px 0 0", fontSize: 30, lineHeight: 1.1}}>{c.title}</p>
                            <p style={{marginTop: 12}}>{c.text}{c.link && <> <a href={c.link.href}>{c.link.label}</a>.</>}</p></div>
                    ))}
                </div>
            </section>

            <section id="work" aria-labelledby="h-work">
                <SecHead num="β" title={site.selected.title} id="h-work"/>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 16, margin: "-20px 0 32px"}}>
                    <p className="mute" style={{maxWidth: "64ch"}}>{site.selected.lede}</p>
                    <Link to="/projects" style={{minHeight: 44, display: "inline-flex", alignItems: "center"}}>{site.selected.linkLabel}</Link>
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
                <SecHead num="γ" title={site.toolkit.title} id="h-toolkit" lede={site.toolkit.lede}/>
                <div className="floor">
                    {tiers.map((s, i) => (
                        <div key={s.slug} className="tile" style={{width: `${floor[i % floor.length]![1]}%`, backgroundColor: floor[i % floor.length]![0]}}>
                            <span>{s.data.title}</span><span>{s.data.items.join(" · ")}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section id="path" aria-labelledby="h-path">
                <SecHead num="δ" title={site.path.title} id="h-path"/>
                <div style={{display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 16, margin: "-20px 0 32px"}}>
                    <p className="mute" style={{maxWidth: "64ch"}}>{site.path.lede}</p>
                    <Link to="/work" style={{minHeight: 44, display: "inline-flex", alignItems: "center"}}>{site.path.linkLabel}</Link>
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
                    <p className="mute" aria-live="polite">{lit < 0 ? "Not started." : lit >= stops.length - 1 ? "Arrived: now." : `At stop ${lit + 1} of ${stops.length}: ${stops[lit]!.name}.`}</p>
                </div>
            </section>

            <section id="contact" aria-labelledby="h-contact" style={{paddingBottom: 88}}>
                <SecHead num="ε" title={site.contact.title} id="h-contact" lede={site.contact.lede}/>
                <div className="g2">
                    <ContactForm/>
                    <Console/>
                </div>
            </section>
        </main>
    );
};
