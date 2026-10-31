import {Link, useParams} from "react-router";
import {Changelog} from "@/components/Changelog";
import {Panel} from "@/components/Panel";
import {mdxComponents} from "@/components/mdx";
import {changelogFor, education, projects, resolveRef, skills, work, type Entry} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";
import {NotFoundPage} from "@/pages/NotFoundPage";

const useEntry = <T extends { title: string }>(entries: Entry<T>[]) => {
    const {slug = ""} = useParams();
    const entry = entries.find((e) => e.slug === slug);
    useDocumentTitle(entry?.data.title);
    return entry;
};

/** The pages below are the "servers" behind the child slabs: one per work, project or skill. */
export const WorkPage = ({kind}: { kind: "work" | "education" }) => {
    const entry = useEntry(kind === "work" ? work : education);
    if (!entry) return <NotFoundPage what="server"/>;
    const {data, Body, slug} = entry;

    return (
        <Panel file={`content/${kind}/${slug}.mdx`}>
            <h2>{data.title}</h2>
            <p className="sub">{data.summary}</p>
            <p className="meta-line" style={{margin: "0 0 24px"}}>
                {data.org} &middot; {data.start} to {data.end ?? "present"}
            </p>
            <div className="prose"><Body components={mdxComponents}/></div>
            <Changelog entries={changelogFor(kind, slug)}/>
        </Panel>
    );
};

export const ProjectPage = () => {
    const entry = useEntry(projects);
    if (!entry) return <NotFoundPage what="server"/>;
    const {data, Body, slug} = entry;

    return (
        <Panel file={`content/projects/${slug}.mdx`}>
            <h2>{data.title}</h2>
            <p className="sub">{data.summary}</p>
            <p className="meta-line" style={{margin: "0 0 12px"}}>status: {data.status}</p>
            <div className="row" style={{marginBottom: 20}}>
                <a href={data.repo}>View the source</a>
                {data.link && <a href={data.link}>Visit the site</a>}
            </div>
            <div className="prose"><Body components={mdxComponents}/></div>
            {data.tags.length > 0 && (
                <ul className="chips" aria-label="Tags">
                    {data.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
            )}
            <Changelog entries={changelogFor("project", slug)}/>
        </Panel>
    );
};

export const SkillPage = () => {
    const entry = useEntry(skills);
    if (!entry) return <NotFoundPage what="server"/>;
    const {data, Body, slug} = entry;
    const used = data.usedIn.flatMap((ref) => resolveRef(ref) ?? []);

    return (
        <Panel file={`content/skills/${slug}.mdx`}>
            <h2>{data.title}</h2>
            {data.summary && <p className="sub">{data.summary}</p>}
            <div className="prose"><Body components={mdxComponents}/></div>
            <ul className="chips" style={{marginTop: 0}} aria-label="Items">
                {data.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            {used.length > 0 && (
                <>
                    <h3>Used in</h3>
                    <div className="row">
                        {used.map((ref) => <Link key={ref.path} className="lnk mono" to={ref.path}>{ref.label}</Link>)}
                    </div>
                </>
            )}
        </Panel>
    );
};
