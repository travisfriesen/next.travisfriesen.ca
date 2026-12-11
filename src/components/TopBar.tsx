import {NavLink} from "react-router";
import {useTheme} from "@/hooks/useTheme";
import {navIcon} from "@/lib/icons";

const Icon = ({name}: {name: string}) => (
    <svg width="20" height="20" viewBox="0 0 64 64" shapeRendering="crispEdges" aria-hidden="true">
        {navIcon(name).map((c) => <rect key={`${c.x},${c.y}`} x={c.x} y={c.y} width={7} height={7} fill="currentColor"/>)}
    </svg>
);

const items = [
    {to: "/", label: "Home", icon: "home", end: true},
    {to: "/work", label: "Work", icon: "work", end: false},
    {to: "/projects", label: "Projects", icon: "projects", end: false},
    {to: "/blog", label: "Blog", icon: "blog", end: false},
];

export const TopBar = () => {
    const {theme, toggle} = useTheme();
    const label = theme === "dark" ? "Light theme" : "Dark theme";
    return (
        <header className="topbar">
            <div className="topbar-in">
                <NavLink to="/" className="brand">Travis Friesen</NavLink>
                <div className="navbox">
                    <nav aria-label="Pages">
                        {items.map((n, i) => (
                            <span className="navwrap" key={n.to}>
                                <NavLink to={n.to} end={n.end} className="navitem" aria-label={n.label}>
                                    <Icon name={n.icon}/><span className="navlabel">{n.label}</span>
                                </NavLink>
                                {i < items.length - 1 && <span className="sep" aria-hidden="true"/>}
                            </span>
                        ))}
                    </nav>
                    <span className="sep" aria-hidden="true"/>
                    <button type="button" className="navitem" aria-label={label} onClick={toggle}>
                        <Icon name={theme === "dark" ? "sun" : "moon"}/><span className="navlabel">{label}</span>
                    </button>
                </div>
            </div>
        </header>
    );
};
