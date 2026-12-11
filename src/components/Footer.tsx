import {Link} from "react-router";
import {profile} from "@/content";

export const Footer = () => (
    <>
        <div className="key" aria-hidden="true"/>
        <footer className="pad foot">
            <span>© {profile.data.name}. Laid tile by tile. Build {__GIT_HASH__}, {__BUILD_DATE__}.</span>
            <nav aria-label="Elsewhere">
                <Link to="/#contact">Contact</Link>
                {profile.data.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                <a href="https://infrastructure.travisfriesen.ca">Olympus</a>
            </nav>
        </footer>
    </>
);
