import {Link} from "react-router";
import {Panel} from "@/components/Panel";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";

export const NotFoundPage = ({what = "page"}: { what?: string }) => {
    useDocumentTitle("Not found");

    return (
        <Panel file="404">
            <h2>No such {what}</h2>
            <p className="sub">That address is not in the rack. Pick a slab on the left, or go back to the <Link to="/">start</Link>.</p>
        </Panel>
    );
};
