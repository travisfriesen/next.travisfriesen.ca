// Turns design/tokens.json into src/styles/tokens.css. Run with `pnpm tokens`.
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";

const tokens = JSON.parse(readFileSync("design/tokens.json", "utf8"));
const light = [];
const dark = [];

for (const token of tokens.color.tokens) {
    light.push(`  --color-${token.name}: ${token.value.light};`);
    dark.push(`  --color-${token.name}: ${token.value.dark};`);
}

for (const token of tokens.shadow.tokens) {
    light.push(`  --${token.name}: ${token.value.light};`);
    dark.push(`  --${token.name}: ${token.value.dark};`);
}

const shared = [];
for (const [key, family] of Object.entries(tokens.type.families)) {
    shared.push(`  --font-${key}: ${family};`);
}
for (const group of tokens.type.groups) {
    for (const style of group.styles) {
        const p = `--type-${style.name}`;
        shared.push(`  ${p}-size: ${style.fontSize};`);
        shared.push(`  ${p}-leading: ${style.lineHeight};`);
        shared.push(`  ${p}-weight: ${style.fontWeight};`);
        if (style.letterSpacing) shared.push(`  ${p}-tracking: ${style.letterSpacing};`);
    }
}
for (const token of tokens.spacing.tokens) shared.push(`  --${token.name}: ${token.value};`);
for (const token of tokens.radius.tokens) shared.push(`  --${token.name}: ${token.value};`);
for (const token of tokens.border.tokens) shared.push(`  --${token.name}: ${token.value};`);

const css = `/* Generated from design/tokens.json by scripts/build-tokens.mjs. Do not edit. */
:root {
${[...shared, ...light].join("\n")}
}

[data-theme="dark"] {
${dark.join("\n")}
}
`;

mkdirSync("src/styles", {recursive: true});
writeFileSync("src/styles/tokens.css", css);
console.log("wrote src/styles/tokens.css");
