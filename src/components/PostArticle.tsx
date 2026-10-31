import {Link, useParams} from "react-router";
import {Panel} from "@/components/Panel";
import {mdxComponents} from "@/components/mdx";
import {posts, profile} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {NotFoundPage} from "@/pages/NotFoundPage";

export const PostArticle = () => {
    const {id = ""} = useParams();
    const post = posts.find((p) => p.data.id.toLowerCase() === id.toLowerCase());
    useDocumentTitle(post ? `${post.data.id} ${post.data.title}` : undefined);

    if (!post) return <NotFoundPage what="datasheet"/>;
    const {data, Body} = post;

    return (
        <Panel file={`content/posts/${post.slug}.mdx`}>
            <article className="article">
                <Link className="lnk" to="/posts">All datasheets</Link>
                <p className="article-no">{data.id}</p>
                <h2>{data.title}</h2>

                <dl className="metastrip">
                    <div><dt>Author</dt><dd>{profile.data.name}</dd></div>
                    <div><dt>Date</dt><dd>{data.date}</dd></div>
                    <div><dt>Revision</dt><dd>{data.revision}</dd></div>
                    {data.applies && <div><dt>Applies to</dt><dd>{data.applies}</dd></div>}
                </dl>

                <div className="abstract">
                    <strong>Abstract</strong>
                    <p>{data.abstract}</p>
                </div>

                <div className="prose"><Body components={mdxComponents}/></div>

                <h3>Revision history</h3>
                <div className="tablewrap">
                    <table className="spec">
                        <thead>
                            <tr><th scope="col">Revision</th><th scope="col">Date</th><th scope="col">Change</th></tr>
                        </thead>
                        <tbody>
                            <tr><th scope="row">{data.revision}</th><td>{data.date}</td><td>First published</td></tr>
                        </tbody>
                    </table>
                </div>
            </article>
        </Panel>
    );
};
