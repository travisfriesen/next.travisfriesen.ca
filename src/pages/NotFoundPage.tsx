import {Link} from "react-router";
import {useDocumentTitle} from "@/hooks/useDocumentTitle";

export const NotFoundPage = ({what = "page"}: {what?: string}) => {
    useDocumentTitle("Not found");
    return (
        <main className="pad page">
            <section>
                <p className="num">Ω</p>
                <h1 className="h2">No such {what}</h1>
                <p className="lede">That address is not on the map. <Link to="/">Back to the start</Link>.</p>
            </section>
        </main>
    );
};
