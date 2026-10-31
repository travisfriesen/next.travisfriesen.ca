import {relative, sep} from "node:path";
import type {Plugin} from "vite";
import {formatIssues, homelabSchema, schemaForPath} from "../src/content/schemas.ts";

type Node = {
    type: string;
    name?: string;
    value?: unknown;
    properties?: Node[];
    elements?: Node[];
    key?: Node;
    argument?: Node;
    operator?: string;
    declaration?: Node;
    declarations?: Node[];
    init?: Node;
    body?: Node[];
    children?: Node[];
    data?: {estree?: Node};
};

const toValue = (node: Node): unknown => {
    switch (node.type) {
        case "Literal":
            return node.value;
        case "UnaryExpression":
            return node.operator === "-" ? -(toValue(node.argument!) as number) : toValue(node.argument!);
        case "ArrayExpression":
            return node.elements!.map(toValue);
        case "ObjectExpression":
            return Object.fromEntries(
                node.properties!.map((prop) => [
                    String(prop.key!.type === "Identifier" ? prop.key!.name : prop.key!.value),
                    toValue(prop.value as Node),
                ]),
            );
        default:
            throw new Error(`unsupported value in frontmatter (${node.type}). Quote dates and keep values simple.`);
    }
};

const findFrontmatter = (tree: Node): unknown => {
    for (const child of tree.children ?? []) {
        const program = child.data?.estree;
        const exported = program?.body?.[0]?.declaration?.declarations?.[0];
        if (child.type === "mdxjsEsm" && exported?.init) {
            return toValue(exported.init);
        }
    }
    return undefined;
};

/**
 * Remark plugin that runs after remark-mdx-frontmatter and fails the build
 * with the file name and each bad field when frontmatter does not match its zod schema.
 */
export const validateFrontmatter = (root: string, skipDrafts: boolean) => () => (tree: Node, file: {path?: string; fail: (m: string) => never}) => {
    if (!file.path) return;
    const relativePath = relative(`${root}${sep}content`, file.path).split(sep).join("/");
    const schema = schemaForPath(relativePath);
    if (!schema) return;

    let data: unknown;
    try {
        data = findFrontmatter(tree);
    } catch (error) {
        file.fail(`content/${relativePath}: ${(error as Error).message}`);
    }
    if (data === undefined) file.fail(`content/${relativePath}: missing frontmatter block`);
    if (skipDrafts && (data as {draft?: unknown}).draft === true) return;

    const result = schema.safeParse(data);
    if (!result.success) {
        file.fail(`Invalid frontmatter in content/${relativePath}\n${formatIssues(result.error)}`);
    }
};

/** Validates content/homelab.json at build time. */
export const validateHomelab = (): Plugin => ({
    name: "validate-homelab",
    enforce: "pre",
    transform(code, id) {
        if (!id.endsWith("content/homelab.json")) return;
        let data: unknown;
        try {
            data = JSON.parse(code);
        } catch (error) {
            this.error(`content/homelab.json is not valid JSON: ${(error as Error).message}`);
        }
        const result = homelabSchema.safeParse(data);
        if (!result.success) this.error(`Invalid content/homelab.json\n${formatIssues(result.error)}`);
    },
});

/** In production builds, reduces drafts to a bare "draft: true" stub so their text never ships. */
export const dropDrafts = (enabled: boolean): Plugin => ({
    name: "drop-draft-posts",
    enforce: "pre",
    transform(code, id) {
        if (!enabled || !/content\/posts\/[^/]+\.mdx$/.test(id)) return;
        const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(code)?.[1] ?? "";
        if (!/^draft:\s*true\s*$/m.test(block)) return;
        return {code: "---\ndraft: true\n---\n", map: null};
    },
});
