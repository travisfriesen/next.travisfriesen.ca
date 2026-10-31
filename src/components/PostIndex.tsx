import {Link} from "react-router";
import {Panel} from "@/components/Panel";
import {posts} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";

export const postPath = (id: string) => `/posts/${id.toLowerCase()}`;

export const PostIndex = () => {
    useDocumentTitle("Datasheets");

    return (
        <Panel file="content/posts/">
            <h2>Datasheets</h2>
            <p className="sub">Write-ups of things I&apos;ve built, laid out like application notes.</p>
            <div className="an-list">
                {posts.map(({data}) => (
                    <Link className="an" key={data.id} to={postPath(data.id)}>
                        <span className="no">{data.id}</span>
                        <span>
                            <h3>{data.title}{data.draft && <span className="draft">draft</span>}</h3>
                            <p>{data.abstract}</p>
                            <p className="date">{data.date}</p>
                        </span>
                    </Link>
                ))}
            </div>
        </Panel>
    );
};
