import {useMemo} from "react";
import {MapView, type MapLabel, type Pin} from "@/components/MapView";
import {site} from "@/content/site";
import {useTheme} from "@/hooks/useTheme";
import {clusterName, defaultProject, defaultRole, projMap, systemName, workMap} from "@/lib/maps";
import {useMaps} from "@/state/maps";

export const WorkHero = () => {
    const {theme} = useTheme();
    const maps = useMaps();
    const m = useMemo(() => workMap(theme), [theme]);
    const sel = maps.sel("work") ?? defaultRole().id;
    const pins: Pin[] = m.stars.map(({r, x, y}) => ({
        id: r.id, lx: (x + 0.5) * 16, ly: (y + 0.5) * 16, label: r.short ?? r.title,
        aria: `${clusterName(r.cluster)}: ${r.short ?? r.title}`, selected: r.id === sel,
        onPick: () => {
            maps.patch("work", {sel: r.id});
            maps.focusAt("work", (x + 0.5) * 16, (y + 0.5) * 16, 1.3);
            document.getElementById("wmap")?.focus({preventScroll: true});
        },
    }));
    const labels: MapLabel[] = m.clusters.map((c) => ({key: c.id, name: c.name, lx: c.lx, ly: c.ly}));
    return <MapView kind="work" id="wmap" tiles={m.tiles} pins={pins} labels={labels} num="α" title={site.pages.work.title}
                    lede={site.pages.work.lede} ariaLabel={site.pages.work.alt ?? ""}/>;
};

export const ProjectsHero = () => {
    const {theme} = useTheme();
    const maps = useMaps();
    const m = useMemo(() => projMap(theme), [theme]);
    const sel = maps.sel("projects") ?? defaultProject().id;
    const pins: Pin[] = m.planets.map(({p, x, y}) => ({
        id: p.id, lx: x * 16, ly: y * 16, label: p.name, aria: `${systemName(p.system)}: ${p.name}`, selected: p.id === sel,
        callout: {meta: [p.status, p.year].filter(Boolean).join(" · "), links: p.links},
        onPick: () => {
            maps.patch("projects", {sel: p.id});
            maps.focusAt("projects", x * 16, y * 16, 1.9);
            document.getElementById("pmap")?.focus({preventScroll: true});
        },
    }));
    const labels: MapLabel[] = m.systems.map((s) => ({
        key: s.id, name: s.name, lx: s.lx, ly: s.ly, aria: `Zoom to ${s.name}`,
        onPick: () => {
            maps.patch("projects", {filter: s.id});
            maps.frameBox("projects", s);
        },
    }));
    return <MapView kind="projects" id="pmap" tiles={m.tiles} pins={pins} labels={labels} num="α" title={site.pages.projects.title}
                    lede={site.pages.projects.lede} ariaLabel={site.pages.projects.alt ?? ""}/>;
};

