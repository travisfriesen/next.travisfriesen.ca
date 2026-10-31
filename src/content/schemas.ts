import {z} from "zod";

export const accents = ["orange", "blue", "amber", "green"] as const;
export const statuses = ["up", "degraded", "down"] as const;

export const profileSchema = z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    intro: z.string().min(1),
    links: z.array(z.object({label: z.string().min(1), href: z.string().min(1)})).default([]),
});

export const workSchema = z.object({
    title: z.string().min(1),
    org: z.string().min(1),
    role: z.string(),
    start: z.string().min(1),
    end: z.string().optional(),
    summary: z.string().min(1),
    order: z.number().default(0),
});

export const projectSchema = z.object({
    title: z.string().min(1),
    status: z.enum(["active", "wip", "shipped", "archived"]),
    repo: z.string().default("#"),
    link: z.string().optional(),
    summary: z.string().min(1),
    tags: z.array(z.string()).default([]),
    order: z.number().default(0),
});

export const skillSchema = z.object({
    title: z.string().min(1),
    role: z.string().optional(),
    summary: z.string().optional(),
    items: z.array(z.string()).min(1),
    usedIn: z.array(z.string()).default([]),
    order: z.number().default(0),
});

export const postSchema = z.object({
    id: z.string().regex(/^AN-\d{3}$/, "must look like AN-001"),
    title: z.string().min(1),
    date: z.string().min(1),
    abstract: z.string().min(1),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    applies: z.string().optional(),
    revision: z.number().int().positive().default(1),
});

export const changelogKinds = ["release", "fix", "incident", "counter", "planned", "redacted"] as const;

export const changelogSchema = z
    .object({
        scope: z.enum(["work", "education", "project", "homelab"]),
        ref: z.string().optional(),
        date: z.string().min(1),
        subject: z.string().min(1),
        body: z.string().optional(),
        kind: z.enum(changelogKinds).default("release"),
    })
    .refine((entry) => entry.scope === "homelab" || !!entry.ref, {
        path: ["ref"],
        message: "work and project entries need a ref (the slug of the page they belong to)",
    });

const id = z.string().regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes");

export const homelabSchema = z
    .object({
        gateway: z.object({id, label: z.string(), note: z.string()}),
        zones: z
            .array(z.object({id, label: z.string(), vlan: z.string(), accent: z.enum(accents), note: z.string()}))
            .min(1),
        nodes: z.array(z.object({id, label: z.string(), zone: id, note: z.string().optional(), statusKey: z.string()})),
        links: z.array(z.object({from: id, to: id})),
        sample: z.object({
            allUp: z.record(z.string(), z.enum(statuses)),
            mixed: z.record(z.string(), z.enum(statuses)),
            incident: z.record(z.string(), z.enum(statuses)),
        }),
    })
    .superRefine((lab, ctx) => {
        const zoneIds = new Set(lab.zones.map((zone) => zone.id));
        const nodeIds = new Set(lab.nodes.map((node) => node.id));
        lab.nodes.forEach((node, i) => {
            if (!zoneIds.has(node.zone)) {
                ctx.addIssue({code: "custom", path: ["nodes", i, "zone"], message: `unknown zone "${node.zone}"`});
            }
        });
        lab.links.forEach((link, i) => {
            if (link.from !== lab.gateway.id) {
                ctx.addIssue({code: "custom", path: ["links", i, "from"], message: "links must start at the gateway"});
            }
            if (!zoneIds.has(link.to)) {
                ctx.addIssue({code: "custom", path: ["links", i, "to"], message: `unknown zone "${link.to}"`});
            }
        });
        for (const scenario of ["allUp", "mixed", "incident"] as const) {
            for (const key of Object.keys(lab.sample[scenario])) {
                if (!nodeIds.has(key)) {
                    ctx.addIssue({code: "custom", path: ["sample", scenario, key], message: `unknown node "${key}"`});
                }
            }
        }
    });

export type Profile = z.infer<typeof profileSchema>;
export type Work = z.infer<typeof workSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Skill = z.infer<typeof skillSchema>;
export type Post = z.infer<typeof postSchema>;
export type ChangelogEntry = z.infer<typeof changelogSchema>;
export type Homelab = z.infer<typeof homelabSchema>;
export type Status = (typeof statuses)[number];
export type Accent = (typeof accents)[number];

/** Picks the schema for a content file from its path under content/. */
export const schemaForPath = (relativePath: string) => {
    if (relativePath === "profile.mdx") return profileSchema;
    const dir = relativePath.split("/")[0];
    const byDir = {
        work: workSchema,
        education: workSchema,
        projects: projectSchema,
        skills: skillSchema,
        posts: postSchema,
        changelog: changelogSchema,
    } as const;
    return byDir[dir as keyof typeof byDir];
};

export const formatIssues = (error: z.ZodError) =>
    error.issues.map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`).join("\n");
