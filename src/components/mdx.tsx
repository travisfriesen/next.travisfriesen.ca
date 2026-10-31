import type {AnchorHTMLAttributes} from "react";
import {Link} from "react-router";

const MdxLink = ({href = "", children, ...rest}: AnchorHTMLAttributes<HTMLAnchorElement>) =>
    href.startsWith("/") ? <Link to={href}>{children}</Link> : <a href={href} {...rest}>{children}</a>;

/** Elements and components available inside every .mdx file. */
export const mdxComponents = {
    a: MdxLink,
};
