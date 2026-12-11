import {
    changelogFor, education, groups, homelab, posts, profile, projects, skills, work,
    type Group,
} from "@/content";
import type {ChangelogEntry} from "@/content/schemas";
import {box, markdown, tone, wrap, type Out, type Seg, type Tone} from "@/terminal/ascii";

const rawFiles = import.meta.glob<string>("/content/**/*.mdx", {query: "?raw", import: "default", eager: true});
const raw = (path: string) => rawFiles[`/${path}`] ?? "";

const kindTone: Record<ChangelogEntry["kind"], Tone> = {
    release: "green", fix: "amber", incident: "red", counter: "blue", planned: "dim", redacted: "dim",
};

const changelog = (entries: ChangelogEntry[], inner: number): Out[] => {
    if (!entries.length) return [];
    const lead = 22;
    const lines: Out[] = ["", tone("changelog", "amber")];
    for (const e of entries) {
        const [first = "", ...more] = wrap(e.subject, inner - lead);
        lines.push([
            {t: `${e.date.slice(0, 10).padEnd(12)}`, c: "dim"},
            {t: e.kind.padEnd(10), c: kindTone[e.kind]},
            {t: first},
        ]);
        more.forEach((text) => lines.push(" ".repeat(lead) + text));
        if (e.body) wrap(e.body, inner - lead).forEach((text) => lines.push(tone(" ".repeat(lead) + text, "dim")));
    }
    return lines;
};

const labelled = (label: string, value: string, inner: number): Out[] =>
    wrap(value, inner - label.length - 2).map((text, i) => [
        {t: i === 0 ? `${label}: ` : " ".repeat(label.length + 2), c: "orange" as const},
        {t: text},
    ]);

const heading = (title: string, summary: string, inner: number): Out[] => [
    tone(title, "hi"),
    ...wrap(summary, inner).map((text) => tone(text, "dim")),
    "",
];

export const profilePage = (cols: number): Out[] => {
    const inner = cols - 4;
    const {data} = profile;
    return box("content/profile.mdx", [
        tone(data.name, "hi"),
        tone(data.role, "orange"),
        "",
        ...markdown(raw("content/profile.mdx"), inner),
        "",
        ...data.links.flatMap((link) => labelled(link.label.toLowerCase(), link.href, inner)),
    ], cols);
};

export const groupPage = (group: Group, cols: number): Out[] => {
    const inner = cols - 4;
    const name = Math.max(...group.servers.map((s) => s.slug.length)) + 2;
    const rows = group.servers.flatMap((server): Out[] =>
        wrap(server.title, inner - name).map((text, i) => [
            {t: (i === 0 ? server.slug : "").padEnd(name), c: "orange" as const},
            {t: text},
        ]),
    );
    return box(group.file, [
        ...wrap(group.intro, inner),
        "",
        ...rows,
        "",
        tone(`read one with: ${group.id} <name>`, "dim"),
    ], cols);
};

export const serverPage = (group: Group, slug: string, cols: number): Out[] | undefined => {
    const inner = cols - 4;
    const file = `content/${group.id}/${slug}.mdx`;
    const body = markdown(raw(file), inner);
    const meta: Out[] = [];
    let top: Out[];
    let log: ChangelogEntry[] = [];

    if (group.id === "work" || group.id === "education") {
        const entry = (group.id === "work" ? work : education).find((e) => e.slug === slug);
        if (!entry) return undefined;
        top = heading(entry.data.title, entry.data.summary, inner);
        meta.push(...labelled("where", entry.data.org, inner), ...labelled("when", `${entry.data.start} to ${entry.data.end ?? "present"}`, inner));
        log = changelogFor(group.id, slug);
    } else if (group.id === "projects") {
        const entry = projects.find((e) => e.slug === slug);
        if (!entry) return undefined;
        top = heading(entry.data.title, entry.data.summary, inner);
        meta.push(...labelled("status", entry.data.status, inner));
        if (entry.data.repo !== "#") meta.push(...labelled("source", entry.data.repo, inner));
        if (entry.data.link) meta.push(...labelled("site", entry.data.link, inner));
        if (entry.data.tags.length) meta.push(...labelled("tags", entry.data.tags.join(", "), inner));
        log = changelogFor("project", slug);
    } else {
        const entry = skills.find((e) => e.slug === slug);
        if (!entry) return undefined;
        top = heading(entry.data.title, entry.data.summary ?? "", inner);
        meta.push(...labelled("items", entry.data.items.join(", "), inner));
        if (entry.data.usedIn.length) meta.push(...labelled("used in", entry.data.usedIn.join(", "), inner));
    }

    return box(file, [...top, ...meta, ...(body.length ? ["", ...body] : []), ...changelog(log, inner)], cols);
};

export const homelabPage = (cols: number): Out[] => {
    const inner = cols - 4;
    const status = homelab.sample.allUp;
    const dot = (id: string): Seg => {
        const s = status[id] ?? "up";
        return {t: "● ", c: s === "up" ? "green" : s === "degraded" ? "amber" : "red"};
    };
    const lines: Out[] = [
        ...wrap("A home lab running Kubernetes and Docker, managed as code.", inner),
        "",
        tone(homelab.gateway.label, "orange"),
        ...wrap(homelab.gateway.note, inner - 2).map((text) => tone(`  ${text}`, "dim")),
    ];
    homelab.zones.forEach((zone, zi) => {
        const last = zi === homelab.zones.length - 1;
        const branch = last ? "└──" : "├──";
        const pipe = last ? "   " : "│  ";
        lines.push(tone("│", "dim"));
        lines.push([{t: `${branch} `, c: "dim"}, {t: zone.label, c: zone.accent === "green" ? "green" : zone.accent === "amber" ? "amber" : zone.accent === "blue" ? "blue" : "orange"}, {t: `  ${zone.vlan}`, c: "dim"}]);
        wrap(zone.note, inner - 5).forEach((text) => lines.push([{t: `${pipe}  `, c: "dim"}, {t: text, c: "dim"}]));
        const nodes = homelab.nodes.filter((n) => n.zone === zone.id);
        const row: Seg[] = [{t: `${pipe}  `, c: "dim"}];
        let used = 5;
        for (const node of nodes) {
            const width = node.label.length + 4;
            if (used + width > inner) {
                lines.push(row.splice(0, row.length, {t: `${pipe}  `, c: "dim"}));
                used = 5;
            }
            row.push(dot(node.id), {t: `${node.label}  `});
            used += width;
        }
        lines.push(row);
    });
    lines.push("", tone("sample data, not a live feed", "dim"), ...changelog(changelogFor("homelab"), inner));
    return box("content/homelab.json", lines, cols);
};

export const postsPage = (cols: number): Out[] => {
    const inner = cols - 4;
    const rows = posts.flatMap(({slug, data}): Out[] => [
        [{t: `${data.id}  `, c: "orange"}, {t: wrap(data.title, inner - 8)[0] ?? ""}],
        ...wrap(data.title, inner - 8).slice(1).map((text) => `        ${text}`),
        ...wrap(data.abstract, inner - 8).map((text) => tone(`        ${text}`, "dim")),
        tone(`        read it with: posts ${slug}`, "dim"),
        "",
    ]);
    rows.pop();
    return box("content/posts/", rows, cols);
};

export const postPage = (slug: string, cols: number): Out[] | undefined => {
    const inner = cols - 4;
    const post = posts.find((p) => p.slug === slug);
    if (!post) return undefined;
    const {data} = post;
    return box(`content/posts/${slug}.mdx`, [
        [{t: `${data.id}  `, c: "orange"}, {t: data.title, c: "hi"}],
        tone(`${data.date}  rev ${data.revision}${data.applies ? `  applies to: ${data.applies}` : ""}`.slice(0, inner), "dim"),
        "",
        ...wrap(data.abstract, inner),
        "",
        ...markdown(raw(`content/posts/${slug}.mdx`), inner),
    ], cols);
};

export const contactPage = (cols: number): Out[] => {
    const inner = cols - 4;
    return box("contact", [
        ...profile.data.links.flatMap((link) => labelled(link.label.toLowerCase(), link.href, inner)),
        "",
        ...wrap("The message form is on the website. Leave with exit or Ctrl+D and use Contact in the top nav.", inner).map((text) => tone(text, "dim")),
    ], cols);
};

const palette: Seg[] = (["red", "orange", "amber", "green", "blue"] as const).map((c) => ({t: "███", c}));

export const neofetch = (cols: number): Out[] => {
    const rack = ["travis", "work", "education", "projects", "skills", "homelab", "posts", "contact"];
    const logo: Out[] = [
        tone("┌────────────────┐", "dim"),
        ...rack.flatMap((name, i): Out[] => [
            ...(i ? [tone("├────────────────┤", "dim")] : []),
            [{t: "│ ", c: "dim"}, {t: name.padEnd(12), c: "orange"}, {t: "●● ", c: "green"}, {t: "│", c: "dim"}],
        ]),
        tone("└────────────────┘", "dim"),
    ];
    const items = (slug: string) => skills.find((s) => s.slug === slug)?.data.items.join(", ") ?? "";
    const nodes = homelab.nodes;
    const count = (prefix: string) => nodes.filter((n) => n.id.startsWith(prefix)).length;
    const servers = groups.reduce((sum, g) => sum + g.servers.length, 0);

    const info: Out[] = [
        [{t: "visitor", c: "orange"}, {t: "@"}, {t: "travisfriesen.ca", c: "orange"}],
        tone("─".repeat(23), "dim"),
        ...[
            ["Name", profile.data.name],
            ["Role", profile.data.role],
            ["School", "University of Manitoba, B.Sc. CS"],
            ["Minor", "Philosophy"],
            ["Work", "RBC, two terms, Toronto"],
            ["Council", "CSSA president"],
            ["Languages", items("languages")],
            ["Platform", items("platform")],
            ["IaC", items("iac")],
            ["Homelab", `${count("cp-")} control plane, ${count("w-")} workers, ${count("nas")} nas`],
            ["Rack", `16U, ${servers} servers`],
            ["Site", "React, Vite, MDX"],
            ["Commit", `${__GIT_HASH__}, ${__BUILD_DATE__}`],
        ].filter(([, value]) => value).map(([key, value]): Out => [{t: `${key}: `, c: "orange"}, {t: value}]),
        "",
        palette,
    ];

    const side = cols >= 70;
    const width = cols - (side ? 22 : 0);
    const info2 = info.flatMap((line): Out[] => {
        const text = typeof line === "string" ? line : line.map((s) => s.t).join("");
        if ([...text].length <= width || typeof line === "string") return [line];
        const [key, ...rest] = line;
        const lead = key.t.length;
        const parts = wrap(rest.map((s) => s.t).join(""), width - lead);
        return parts.map((part, i): Out => [{t: i === 0 ? key.t : " ".repeat(lead), c: "orange"}, {t: part}]);
    });
    if (!side) return [...info2];
    const pad = Math.max(logo.length, info2.length);
    return Array.from({length: pad}, (_, i): Out => {
        const l = logo[i] ?? "";
        const text = typeof l === "string" ? l : l.map((s) => s.t).join("");
        const gap = " ".repeat(22 - [...text].length);
        return [...(typeof l === "string" ? [{t: l}] : l), {t: gap}, ...(typeof info2[i] === "string" ? [{t: info2[i] as string}] : (info2[i] ?? []) as Seg[])];
    });
};
