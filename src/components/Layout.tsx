import {useEffect} from "react";
import {Link, Outlet, useLocation} from "react-router";
import {Footer} from "@/components/Footer";
import {Rack} from "@/components/Rack";
import {ThemeToggle} from "@/components/ThemeToggle";
import {profile} from "@/content";

export const Layout = () => {
    const {pathname} = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="wrap">
            <a className="skip" href="#main">Skip to content</a>
            <header>
                <nav className="topnav" aria-label="Elsewhere">
                    <Link className="brand" to="/">travisfriesen.ca</Link>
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
    );
};
