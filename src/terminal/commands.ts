import {groups, posts, profile, type Group, type Server} from "@/content";
import {tone, type Out} from "@/terminal/ascii";
import {contactPage, groupPage, homelabPage, neofetch, postPage, postsPage, profilePage, serverPage} from "@/terminal/pages";

export type Effect =
    | {type: "exit"}
    | {type: "clear"}
    | {type: "browse"; path: string}
    | {type: "theme"}
    | {type: "power"; on: boolean};

export interface Result {
    out: Out[];
    /** New working directory: "" is home, otherwise a group id. */
    cwd?: string;
    effect?: Effect;
}

const groupById = (id: string) => groups.find((group) => group.id === id);
const postBySlug = (name: string) => posts.find((p) => p.slug === name.toLowerCase() || p.data.id.toLowerCase() === name.toLowerCase());

type Target =
    | {kind: "home"}
    | {kind: "profile"}
    | {kind: "group"; group: Group}
    | {kind: "server"; group: Group; server: Server}
    | {kind: "page"; name: "homelab" | "contact"}
    | {kind: "posts"}
    | {kind: "post"; slug: string};

/** Resolves "work", "work/rbc", "rbc" (inside work), "posts/an-001", "README", "~" or "..". */
const resolve = (cwd: string, arg: string): Target | undefined => {
    const clean = arg.replace(/\/+$/, "");
    if (clean === "~" || clean === "/" || clean === "") return {kind: "home"};
    const parts = clean.replace(/^(~\/|\/)/, "").split("/");
    const [first, second] = parts;
    const inside = cwd ? groupById(cwd) : undefined;

    if (/^(readme|profile|about)(\.md)?$/i.test(first) && parts.length === 1) return {kind: "profile"};
    if (first === "posts") {
        if (parts.length === 1) return {kind: "posts"};
        const post = postBySlug(second);
        return post ? {kind: "post", slug: post.slug} : undefined;
    }

    const group = parts.length === 2 ? groupById(first) : inside ?? groupById(first);
    const slug = parts.length === 2 ? second : inside ? first : undefined;
    if (group && slug) {
        const server = group.servers.find((s) => s.slug === slug);
        if (server) return {kind: "server", group, server};
    }
    if (group && !inside && parts.length === 1) return {kind: "group", group};

    if (parts.length === 1) {
        const outer = groupById(first);
        if (outer) return {kind: "group", group: outer};
        if (first === "homelab" || first === "contact") return {kind: "page", name: first};
        const post = postBySlug(first);
        if (post) return {kind: "post", slug: post.slug};
    }
    return undefined;
};

const render = (target: Target, cols: number): Out[] | undefined => {
    switch (target.kind) {
        case "home":
        case "profile": return profilePage(cols);
        case "group": return groupPage(target.group, cols);
        case "server": return serverPage(target.group, target.server.slug, cols);
        case "page": return target.name === "homelab" ? homelabPage(cols) : contactPage(cols);
        case "posts": return postsPage(cols);
        case "post": return postPage(target.slug, cols);
    }
};

const HELP: Out[] = [
    tone("about me", "amber"),
    "  neofetch                the short version",
    "  about                   who I am",
    "  work, education, projects, skills",
    "                          each lists its servers; add a name to read one",
    "                          e.g. projects honkbot, work rbc",
    "  homelab                 the rack at home, in ascii",
    "  posts [name]            datasheets, e.g. posts an-001",
    "  contact                 where to find me",
    "",
    tone("around", "amber"),
    "  ls, cd, cat             the site is a filesystem; Tab completes",
    "  browse <name>           leave the terminal and open the real page",
    "  theme                   flip light and dark",
    "  poweroff, poweron       every server in the rack",
    "  clear                   clear the screen (or Ctrl+L)",
    "  exit                    back to the website (or Ctrl+D)",
    "",
    tone("there may be others. no promises.", "dim"),
];

const jokes: Record<string, string[]> = {
    sudo: ["travis is not in the sudoers file. This incident will be reported."],
    vim: ["vim: you got in. Getting out is on you."],
    emacs: ["emacs: this is a website, not an operating system."],
    nano: ["nano: bold choice, but no."],
    ping: ["PONG. It was a ping, not a pong, but nobody here is checking."],
    uname: ["Rack 6.7.0-travis #1 SMP kubernetes aarch64 GNU/Linux"],
    make: ["make: *** No targets. Stop."],
    git: ["git: the whole site is in the repo in the footer. Go look."],
    docker: ["Cannot connect to the Docker daemon. Is it behind the homelab? It is."],
    kubectl: ["The connection to the server localhost:8080 was refused. Did you specify the right host or port?"],
    flux: ["flux: reconciliation in progress. It is always in progress."],
    terraform: ["Error: no configuration files. Everything is already applied, allegedly."],
    ansible: ["ansible: all hosts unreachable. Kidding. Probably."],
    coffee: ["418 I'm a teapot."],
    hello: ["hi."],
    hi: ["hello."],
    honk: ["HONK."],
    cobol: ["Not here. Ask me about the pipeline that parses it."],
};

const lsHome = (): Out[] => [[
    ...groups.flatMap((group) => [{t: `${group.id}/`, c: "blue" as const}, {t: "  "}]),
    {t: "homelab  posts/  contact  README"},
]];

const lsGroup = (group: Group): Out[] => [group.servers.map((s) => s.slug).join("  ")];

export const run = (input: string, cwd: string, cols: number): Result => {
    const [command = "", ...rest] = input.trim().split(/\s+/);
    const args = rest.filter((arg) => !arg.startsWith("-"));
    const arg = args[0] ?? "";
    const inside = cwd ? groupById(cwd) : undefined;

    const show = (name: string): Result => {
        const target = resolve(cwd, name);
        const out = target && render(target, cols);
        return {out: out ?? [`${command}: ${name}: No such file or directory`]};
    };

    // `work`, `projects honkbot`, `posts an-001`: a command per section.
    if (groupById(command) || command === "posts" || command === "homelab" || command === "contact" || command === "about") {
        const base = command === "about" ? "README" : command;
        const target = arg ? resolve("", `${base}/${arg}`) : resolve("", base);
        const out = target && render(target, cols);
        return {out: out ?? [`${command}: ${arg}: nothing by that name`]};
    }

    switch (command) {
        case "":
            return {out: []};
        case "help":
        case "?":
            return {out: HELP};
        case "exit":
        case "logout":
        case "quit":
            return {out: [], effect: {type: "exit"}};
        case "clear":
            return {out: [], effect: {type: "clear"}};
        case "neofetch":
        case "fastfetch":
            return {out: neofetch(cols)};
        case "whoami":
            return {out: ["visitor", tone(`(${profile.data.name} is the one who built this. Try: about)`, "dim")]};
        case "pwd":
            return {out: [cwd ? `/home/visitor/${cwd}` : "/home/visitor"]};
        case "echo":
            return {out: [rest.join(" ")]};
        case "date":
            return {out: [new Date().toString()]};
        case "ls":
        case "ll":
        case "dir": {
            const target = arg && arg !== "." ? resolve(cwd, arg) : inside ? {kind: "group" as const, group: inside} : {kind: "home" as const};
            if (target?.kind === "group") return {out: lsGroup(target.group)};
            if (target?.kind === "home") return {out: lsHome()};
            if (target?.kind === "posts") return {out: [posts.map((p) => p.slug).join("  ")]};
            if (target) return {out: [arg]};
            return {out: [`ls: cannot access '${arg}': No such file or directory`]};
        }
        case "cd": {
            if (arg === ".." || arg === "~" || arg === "/" || arg === "") return {out: [], cwd: ""};
            const target = resolve(cwd, arg);
            if (target?.kind === "group") return {out: [], cwd: target.group.id};
            if (target) return {out: [`cd: ${arg}: Not a directory (try: cat ${arg})`]};
            return {out: [`cd: ${arg}: No such file or directory`]};
        }
        case "cat":
        case "less":
        case "more":
        case "view":
        case "open":
            return arg ? show(arg) : {out: [`${command}: what, though? Try ls.`]};
        case "browse":
        case "www": {
            const target = arg ? resolve(cwd, arg) : undefined;
            if (!target) return {out: [arg ? `browse: ${arg}: nothing by that name` : "browse: browse what?"]};
            const path =
                target.kind === "server" ? target.server.path
                : target.kind === "group" ? `/${target.group.id}`
                : target.kind === "page" ? `/${target.name}`
                : target.kind === "posts" ? "/posts"
                : target.kind === "post" ? `/posts/${postBySlug(target.slug)?.data.id}`
                : "/";
            return {out: ["Opening the web version..."], effect: {type: "browse", path}};
        }
        case "theme":
        case "dark":
        case "light":
            return {out: ["Flipped."], effect: {type: "theme"}};
        case "poweroff":
        case "shutdown":
        case "halt":
            return {out: ["Powering every server off...", "It is quiet now. Run poweron to bring them back."], effect: {type: "power", on: false}};
        case "poweron":
        case "reboot":
            return {out: ["Powering every server on...", "Fans spinning up."], effect: {type: "power", on: true}};
        case "rm":
            return {out: ["rm: the rack is bolted down and the site is static. Nothing to delete."]};
        default: {
            const joke = jokes[command];
            if (joke) return {out: joke};
            return {out: [`bash: ${command}: command not found (try: help)`]};
        }
    }
};

const commandNames = [
    "help", "neofetch", "about", "work", "education", "projects", "skills", "homelab", "posts", "contact",
    "ls", "cd", "cat", "browse", "theme", "poweroff", "poweron", "clear", "exit", "whoami",
];

/** Tab completion: the first word completes to a command, later words to a name that exists here. */
export const complete = (input: string, cwd: string): {line: string; options: string[]} => {
    const words = input.split(/\s+/);
    const last = words[words.length - 1];
    const section = groupById(words[0]);
    const pool = words.length === 1
        ? commandNames
        : section
            ? section.servers.map((s) => s.slug)
            : words[0] === "posts"
                ? posts.map((p) => p.slug)
                : cwd
            ? [...(groupById(cwd)?.servers.map((s) => s.slug) ?? []), ".."]
            : [...groups.map((g) => g.id), "homelab", "posts", "contact", "README", ...posts.map((p) => p.slug)];
    const options = pool.filter((name) => name.startsWith(last.toLowerCase()) || name.toLowerCase().startsWith(last.toLowerCase()));
    if (!options.length) return {line: input, options: []};
    let common = options[0];
    for (const option of options) while (!option.startsWith(common)) common = common.slice(0, -1);
    const filled = [...words.slice(0, -1), options.length === 1 ? `${common} ` : common].join(" ");
    return {line: filled, options: options.length > 1 ? options : []};
};

export const bannerLines: Out[] = [
    tone(`${profile.data.name}. Terminal edition.`, "hi"),
    "Type help for commands. Try neofetch. Leave with exit or Ctrl+D.",
    "",
];
