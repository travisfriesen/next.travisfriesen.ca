import {Leds, Slab} from "@/components/Slab";
import type {Group} from "@/content";

interface FlyoutProps {
    group: Group;
    pathname: string;
}

/** A small rack of child slabs. Floats beside the main rack on wide screens, expands inline on narrow ones. */
export const Flyout = ({group, pathname}: FlyoutProps) => (
    <div className="fly">
        <nav className="flyrack" aria-label={`${group.title} servers`}>
            <div className="flyhd">{group.id}, {group.servers.length} servers</div>
            <ul>
                {group.servers.map((server) => (
                    <li className={`bay${server.subtitle ? " tall" : ""}`} key={server.slug}>
                        <Slab
                            to={server.path}
                            name={server.slug}
                            subtitle={server.subtitle}
                            accent={group.accent}
                            state={pathname === server.path ? "on" : undefined}
                            trailing={<Leds/>}
                        />
                    </li>
                ))}
            </ul>
        </nav>
    </div>
);
