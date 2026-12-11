import {z} from "zod";
import workJson from "../../content/map/work.json";
import projectsJson from "../../content/map/projects.json";
import {projects as projectEntries, type Entry} from "@/content";
import type {Project} from "@/content/schemas";

/*
 * The adapter layer between content and the two maps. The map code only sees WorkData and ProjData,
 * so a different resume format only needs a different adapter here.
 */

const at = z.tuple([z.number(), z.number()]);
const named = z.object({id: z.string(), name: z.string(), at});

const workSchema = z.object({
    clusters: z.array(named).min(1),
    roles: z.array(z.object({
        id: z.string(),
        cluster: z.string(),
        slug: z.string().optional(),
        title: z.string(),
        org: z.string(),
        short: z.string().optional(),
        start: z.string().default(""),
        end: z.string().nullable().default(null),
        location: z.string().default(""),
        summary: z.string(),
        highlights: z.array(z.string()).default([]),
        stack: z.array(z.string()).default([]),
    })),
});

const projectRowSchema = z.object({
    id: z.string(),
    slug: z.string().optional(),
    system: z.string(),
    order: z.number().default(0),
    icon: z.string(),
    year: z.string().default(""),
    name: z.string().optional(),
    status: z.string().optional(),
    summary: z.string().optional(),
    stack: z.array(z.string()).optional(),
    links: z.array(z.object({label: z.string(), href: z.string()})).optional(),
});

const projectsSchema = z.object({systems: z.array(named).min(1), projects: z.array(projectRowSchema)});

export type WorkData = z.infer<typeof workSchema>;
export type Role = WorkData["roles"][number];

export interface MapProject {
    id: string;
    slug?: string;
    system: string;
    order: number;
    icon: string;
    year: string;
    name: string;
    status: string;
    summary: string;
    stack: string[];
    links: {label: string; href: string}[];
    entry?: Entry<Project>;
}

export interface ProjData {
    systems: z.infer<typeof projectsSchema>["systems"];
    projects: MapProject[];
}

const statusLabel: Record<Project["status"], string> = {active: "In progress", wip: "In progress", shipped: "Shipped", archived: "Archived"};

export const workData: WorkData = workSchema.parse(workJson);

const rows = projectsSchema.parse(projectsJson);
export const projData: ProjData = {
    systems: rows.systems,
    projects: rows.projects.map((row) => {
        const entry = projectEntries.find((e) => e.slug === row.slug);
        const d = entry?.data;
        const links = row.links ?? [
            ...(d?.link ? [{label: "Live site", href: d.link}] : []),
            ...(d && d.repo !== "#" ? [{label: "Source", href: d.repo}] : []),
        ];
        return {
            id: row.id,
            slug: row.slug,
            system: row.system,
            order: row.order,
            icon: row.icon,
            year: row.year,
            name: row.name ?? d?.title ?? row.id,
            status: row.status ?? (d ? statusLabel[d.status] : ""),
            summary: row.summary ?? d?.summary ?? "",
            stack: row.stack ?? d?.tags ?? [],
            links,
            entry,
        };
    }),
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2025-05" becomes "May 2025"; "2025" and empty strings pass through. */
export const fmtDate = (value: string) => {
    const m = /^(\d{4})-(\d{2})$/.exec(value);
    return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : value;
};

export const fmtWhen = (r: Role) => {
    const end = r.end === null ? "now" : fmtDate(r.end);
    return r.start ? `${fmtDate(r.start)} to ${end}` : "Ongoing";
};
