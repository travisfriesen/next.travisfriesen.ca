import {Link} from "react-router";
import {Panel} from "@/components/Panel";
import {groups} from "@/content";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";

export const GroupPage = ({id}: { id: "work" | "education" | "projects" | "skills" }) => {
    const group = groups.find((g) => g.id === id)!;
    useDocumentTitle(group.title);

    return (
        <Panel file={group.file}>
            <h2>{group.title}</h2>
            <p className="sub">{group.intro}</p>
            {group.servers.map((server) => (
                <div className="item" key={server.slug}>
                    <Link className="lnk mono" to={server.path}>{server.slug}</Link>
                    <p>{server.title}</p>
                </div>
            ))}
        </Panel>
    );
};
