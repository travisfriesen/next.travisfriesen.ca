import type {AnchorHTMLAttributes, ReactNode} from "react";
import {Link} from "react-router";
import {ClusterDiagram} from "@/components/ClusterDiagram";

const MdxLink = ({href = "", children, ...rest}: AnchorHTMLAttributes<HTMLAnchorElement>) =>
    href.startsWith("/") ? <Link to={href}>{children}</Link> : <a href={href} {...rest}>{children}</a>;

const Figure = ({caption, children}: { caption: string; children: ReactNode }) => (
    <figure className="fig">
        {children}
        <figcaption>{caption}</figcaption>
    </figure>
);

const SpecTable = ({head, rows}: { head: string[]; rows: string[][] }) => (
    <div className="tablewrap">
        <table className="spec">
            <thead>
                <tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
            </thead>
            <tbody>
                {rows.map((row) => (
                    <tr key={row.join("|")}>
                        {row.map((cell, i) => i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

/** Elements and components available inside every .mdx file. */
export const mdxComponents = {
    a: MdxLink,
    Figure,
    SpecTable,
    ClusterDiagram,
};
