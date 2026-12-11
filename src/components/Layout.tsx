import {useEffect, useRef, useState, type MouseEvent} from "react";
import {Link, Outlet, useLocation} from "react-router";
import {Footer} from "@/components/Footer";
import {Rack} from "@/components/Rack";
import {ThemeToggle} from "@/components/ThemeToggle";
import {profile} from "@/content";
import {Terminal} from "@/terminal/Terminal";

const TAPS = 3;
const TAP_WINDOW_MS = 700;

export const Layout = () => {
    const {pathname} = useLocation();

    const [terminal, setTerminal] = useState(false);
    const taps = useRef<number[]>([]);

    // Easter egg: three quick clicks on the brand turn the site into a terminal.
    const onBrandClick = (event: MouseEvent) => {
        const now = Date.now();
        taps.current = [...taps.current.filter((t) => now - t < TAP_WINDOW_MS), now];
        if (taps.current.length < TAPS) return;
        taps.current = [];
        event.preventDefault();
        setTerminal(true);
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <>
        <div className="wrap" inert={terminal}>
            <a className="skip" href="#main">Skip to content</a>
            <header>
                <nav className="topnav" aria-label="Elsewhere">
                    <Link className="brand" to="/" aria-label="travisfriesen.ca" onClick={onBrandClick}>
                        <span className="brand-prompt" aria-hidden="true">&gt;</span> travisfriesen.ca
                    </Link>
                    <div className="links">
                        {profile.data.links.map((link) => <a key={link.label} href={link.href}>{link.label}</a>)}
                        <Link to="/contact">Contact</Link>
                        <ThemeToggle/>
                    </div>
                </nav>
            </header>
            <div className="shell">
                <Rack/>
                <Outlet/>
            </div>
            <Footer/>
        </div>
        {terminal && <Terminal onExit={() => setTerminal(false)}/>}
        </>
    );
};
