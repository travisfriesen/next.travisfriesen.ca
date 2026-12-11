import {useState} from "react";
import {Link} from "react-router";
import {SecHead} from "@/components/ui";
import {posts} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {useTheme} from "@/hooks/useTheme";

export const BlogPage = () => {
    useDocumentTitle("Blog");
    const {theme} = useTheme();
    const [tag, setTag] = useState("All");
    const tags = ["All", ...new Set(posts.flatMap((p) => p.data.tags))];
    const shown = posts.filter((p) => tag === "All" || p.data.tags.includes(tag));
    const latest = posts[0];
    const t = theme === "light" ? "L" : "D";

    return (
        <main className="pad page" style={{gap: 64, paddingTop: 64}}>
            <section aria-labelledby="h-blog">
                <SecHead num="Α" title="Writing" id="h-blog" as="h1"
                         lede="Notes from the lab, the degree and whatever I am building. Plain, specific and occasionally long."/>
                {latest && (
                    <Link className="card g2" to={`/blog/${latest.data.id.toLowerCase()}`}
                          style={{gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)", gap: 32, textDecoration: "none", color: "var(--ink)"}}>
                        <div className="stack">
                            <p className="mute">Latest · {latest.data.id} · {latest.data.tags.slice(0, 2).join(", ")}</p>
                            <p className="px" style={{fontSize: 44, lineHeight: 1.05, color: "var(--gold)"}}>{latest.data.title}</p>
                            <p style={{maxWidth: "56ch"}}>{latest.data.abstract}</p>
                            <span style={{marginTop: 8, color: "var(--gold)", textDecoration: "underline"}}>Read the post</span>
                        </div>
                        <div aria-hidden="true" style={{minHeight: 180, backgroundColor: "var(--night2)", imageRendering: "pixelated",
                            backgroundImage: `url(/sky/${t}-space.png)`, backgroundPosition: "-1700px -2340px", backgroundSize: "4480px 2624px"}}/>
                    </Link>
                )}
            </section>
            <section aria-labelledby="h-posts">
                <SecHead num="Β" title="All posts" id="h-posts" lede="Newest first."/>
                <div role="group" aria-label="Filter posts" className="controls" style={{marginBottom: 24}}>
                    {tags.map((k) => <button key={k} type="button" className="chip" aria-pressed={k === tag} onClick={() => setTag(k)}>{k}</button>)}
                </div>
                <ol className="postlist">
                    {shown.map((p) => (
                        <li key={p.slug}>
                            <p className="mute">{p.data.date}</p>
                            <div className="stack" style={{gap: 8}}>
                                <Link className="postlink" to={`/blog/${p.data.id.toLowerCase()}`}>{p.data.title}</Link>
                                <p>{p.data.abstract}</p>
                                <p className="mute">{p.data.tags.join(" · ")}</p>
                            </div>
                            <p className="mute">{p.data.id}</p>
                        </li>
                    ))}
                </ol>
            </section>
        </main>
    );
};
