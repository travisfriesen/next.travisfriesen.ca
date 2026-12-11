import {Link, useParams} from "react-router";
import {mdxComponents} from "@/components/mdx";
import {posts, profile} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {NotFoundPage} from "@/pages/NotFoundPage";

export const PostPage = () => {
    const {id = ""} = useParams();
    const i = posts.findIndex((p) => p.data.id.toLowerCase() === id.toLowerCase());
    const post = posts[i];
    useDocumentTitle(post ? `${post.data.id} ${post.data.title}` : undefined);
    if (!post) return <NotFoundPage what="post"/>;

    const {data, Body} = post;
    const older = posts[i + 1];
    const meta = [data.date, `Revision ${data.revision}`, data.applies && `Applies to ${data.applies}`].filter(Boolean).join(" · ");

    return (
        <main className="pad page" style={{paddingTop: 48}}>
            <article className="article">
                <p style={{marginBottom: 16}}>
                    <Link to="/blog">Writing</Link> <span className="mute">/ {data.id}</span>
                </p>
                <h1>{data.title}</h1>
                <p style={{margin: "20px 0 0", fontSize: 22, lineHeight: 1.5}}>{data.abstract}</p>
                <p className="mute" style={{margin: "16px 0 40px"}}>{profile.data.name} · {meta}</p>
                <div className="key" aria-hidden="true" style={{marginBottom: 40}}/>
                <div className="prose"><Body components={mdxComponents}/></div>
                <div className="key" aria-hidden="true" style={{margin: "48px 0 32px"}}/>
                <nav aria-label="More posts" className="g2">
                    <Link className="card stack" to="/blog" style={{gap: 6, textDecoration: "none", color: "var(--ink)"}}>
                        <span className="mute">Back to</span><span className="px" style={{fontSize: 22, color: "var(--gold)"}}>All writing</span>
                    </Link>
                    {older && (
                        <Link className="card stack" to={`/blog/${older.data.id.toLowerCase()}`}
                              style={{gap: 6, textDecoration: "none", color: "var(--ink)", textAlign: "right"}}>
                            <span className="mute">Older post</span><span className="px" style={{fontSize: 22, color: "var(--gold)"}}>{older.data.title}</span>
                        </Link>
                    )}
                </nav>
            </article>
        </main>
    );
};
