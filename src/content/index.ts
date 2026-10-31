import type {ComponentType} from "react";
import type {z} from "zod";
import homelabJson from "../../content/homelab.json";
import {
    changelogSchema,
    formatIssues,
    homelabSchema,
    postSchema,
    profileSchema,
    projectSchema,
    skillSchema,
    workSchema,
    type Accent,
    type ChangelogEntry,
} from "./schemas";

export type MdxBody = ComponentType<{components?: object}>;

interface MdxModule {
    frontmatter: unknown;
    default: MdxBody;
}

export interface Entry<T> {
    slug: string;
    data: T;
    Body: MdxBody;
}

/**
 * Frontmatter is already validated by the build (see plugins/content.ts).
 * Parsing again here applies defaults and gives the data its types.
 */
const load = <S extends z.ZodType>(modules: Record<string, MdxModule>, schema: S): Entry<z.output<S>>[] =>
    Object.entries(modules).flatMap(([path, mod]) => {
        if ((mod.frontmatter as {draft?: unknown}).draft === true && import.meta.env.PROD) return [];
        const result = schema.safeParse(mod.frontmatter);
        if (!result.success) throw new Error(`Invalid frontmatter in ${path}\n${formatIssues(result.error)}`);
        const slug = path.slice(path.lastIndexOf("/") + 1).replace(/\.mdx$/, "");
        return [{slug, data: result.data, Body: mod.default}];
    });

const byOrder = <T extends {order: number}>(a: Entry<T>, b: Entry<T>) =>
    a.data.order - b.data.order || a.slug.localeCompare(b.slug);

const [profile] = load(import.meta.glob<MdxModule>("/content/profile.mdx", {eager: true}), profileSchema);
if (!profile) throw new Error("content/profile.mdx is missing");

export {profile};
export const work = load(import.meta.glob<MdxModule>("/content/work/*.mdx", {eager: true}), workSchema).sort(byOrder);
export const education = load(import.meta.glob<MdxModule>("/content/education/*.mdx", {eager: true}), workSchema).sort(byOrder);
export const projects = load(import.meta.glob<MdxModule>("/content/projects/*.mdx", {eager: true}), projectSchema).sort(byOrder);
export const skills = load(import.meta.glob<MdxModule>("/content/skills/*.mdx", {eager: true}), skillSchema).sort(byOrder);
export const posts = load(import.meta.glob<MdxModule>("/content/posts/*.mdx", {eager: true}), postSchema).sort((a, b) =>
    b.data.id.localeCompare(a.data.id),
);

const changelog = load(import.meta.glob<MdxModule>("/content/changelog/*.mdx", {eager: true}), changelogSchema);

const dateKey = (date: string) => (date.startsWith("[") ? "" : date);

/** Planned entries first, then newest first. Placeholder dates sort last. */
export const changelogFor = (scope: ChangelogEntry["scope"], ref?: string) =>
    changelog
        .map((entry) => entry.data)
        .filter((entry) => entry.scope === scope && (scope === "homelab" || entry.ref === ref))
        .sort((a, b) => {
            if ((a.kind === "planned") !== (b.kind === "planned")) return a.kind === "planned" ? -1 : 1;
            return dateKey(b.date).localeCompare(dateKey(a.date));
        });

const homelabResult = homelabSchema.safeParse(homelabJson);
if (!homelabResult.success) throw new Error(`Invalid content/homelab.json\n${formatIssues(homelabResult.error)}`);
export const homelab = homelabResult.data;

export interface Server {
    slug: string;
    path: string;
    title: string;
    summary: string;
    subtitle?: string;
}

export interface Group {
    id: "work" | "education" | "projects" | "skills";
    title: string;
    file: string;
    intro: string;
    accent: Accent;
    servers: Server[];
}

export const groups: Group[] = [
    {
        id: "work",
        title: "Work",
        file: "content/work/",
        intro: "Where I have worked. Each one is a server with its own changelog.",
        accent: "blue",
        servers: work.map(({slug, data}) => ({
            slug,
            path: `/work/${slug}`,
            title: data.title,
            summary: data.summary,
            subtitle: data.role || undefined,
        })),
    },
    {
        id: "education",
        title: "Education",
        file: "content/education/",
        intro: "Where I study, and the student association I help run.",
        accent: "blue",
        servers: education.map(({slug, data}) => ({
            slug,
            path: `/education/${slug}`,
            title: data.title,
            summary: data.summary,
            subtitle: data.role || undefined,
        })),
    },
    {
        id: "projects",
        title: "Projects",
        file: "content/projects/",
        intro: "Things I build outside of work. Each one is a server with its own changelog.",
        accent: "amber",
        servers: projects.map(({slug, data}) => ({
            slug,
            path: `/projects/${slug}`,
            title: data.title,
            summary: data.summary,
            subtitle: data.status,
        })),
    },
    {
        id: "skills",
        title: "Skills",
        file: "content/skills/",
        intro: "What I work with, and where it shows up.",
        accent: "green",
        servers: skills.map(({slug, data}) => ({
            slug,
            path: `/skills/${slug}`,
            title: data.title,
            summary: data.summary ?? data.title,
            subtitle: data.role,
        })),
    },
];

const pageLinks = new Map<string, {label: string; path: string}>([
    ["homelab", {label: "homelab", path: "/homelab"}],
    ...groups
        .filter((group) => group.id !== "skills")
        .flatMap((group) => group.servers.map((s) => [s.slug, {label: s.slug, path: s.path}] as const)),
]);

/** Turns a slug used in frontmatter (work, project or "homelab") into a link target. */
export const resolveRef = (slug: string) => pageLinks.get(slug);
