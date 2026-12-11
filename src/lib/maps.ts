import {projData, workData, type MapProject, type Role} from "@/content/map";
import {buildProj, buildWork, type Box, type ProjMap, type ThemeName, type WorkMap} from "@/lib/tiles";

const cache = new Map<string, WorkMap | ProjMap>();
const memo = <T extends WorkMap | ProjMap>(key: string, make: () => T) => {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key) as T;
};

export const workMap = (t: ThemeName) => memo(`w-${t}`, () => buildWork(workData, t));
export const projMap = (t: ThemeName) => memo(`p-${t}`, () => buildProj(projData, t));

export const clusterName = (id: string) => workData.clusters.find((c) => c.id === id)?.name ?? id;
export const systemName = (id: string) => projData.systems.find((s) => s.id === id)?.name ?? id;

export const defaultRole = (): Role =>
    workData.roles.find((r) => r.end === null && r.cluster === "work") ??
    workData.roles.filter((r) => r.cluster === "work").at(-1) ??
    workData.roles[0]!;
export const defaultProject = (): MapProject => projData.projects[0]!;

export type {Box};
