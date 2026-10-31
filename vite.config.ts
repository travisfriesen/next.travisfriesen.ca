import {execSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import mdx from "@mdx-js/rollup";
import remarkFrontmatter from "remark-frontmatter";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import rehypeShiki from "@shikijs/rehype";
import {dropDrafts, validateFrontmatter, validateHomelab} from "./plugins/content.ts";

const root = fileURLToPath(new URL(".", import.meta.url)).replace(/[\\/]$/, "");

const gitHash = () => {
    try {
        return execSync("git rev-parse --short HEAD", {stdio: ["ignore", "pipe", "ignore"]}).toString().trim();
    } catch {
        return "[commit hash]";
    }
};

export default defineConfig(({command}) => {
    const production = command === "build";
    return {
        plugins: [
            dropDrafts(production),
            validateHomelab(),
            {
                enforce: "pre",
                ...mdx({
                    remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, validateFrontmatter(root, production)],
                    rehypePlugins: [[rehypeShiki, {themes: {light: "github-dark"}, defaultColor: false}]],
                }),
            },
            react({include: /\.(mdx|js|jsx|ts|tsx)$/}),
        ],
        resolve: {
            alias: {"@": fileURLToPath(new URL("./src", import.meta.url))},
        },
        define: {
            __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
            __GIT_HASH__: JSON.stringify(gitHash()),
        },
    };
});
