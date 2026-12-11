/** Text with an optional colour, so ASCII pages can have coloured parts. */
export type Tone = "dim" | "hi" | "orange" | "blue" | "amber" | "green" | "red";
export interface Seg {
    t: string;
    c?: Tone;
}
export type Out = string | Seg[];

export const segs = (out: Out): Seg[] => (typeof out === "string" ? [{t: out}] : out);
export const plain = (out: Out) => segs(out).map((s) => s.t).join("");
export const len = (out: Out) => [...plain(out)].length;
export const tone = (t: string, c: Tone): Seg[] => [{t, c}];

/** Word-wraps to a width, splitting words that are longer than a line. */
export const wrap = (text: string, width: number): string[] => {
    const lines: string[] = [];
    let line = "";
    for (let word of text.split(/\s+/).filter(Boolean)) {
        while ([...word].length > width) {
            if (line) lines.push(line);
            [line, word] = [[...word].slice(0, width).join(""), [...word].slice(width).join("")];
            lines.push(line);
            line = "";
        }
        if (line && [...line].length + 1 + [...word].length > width) {
            lines.push(line);
            line = word;
        } else {
            line = line ? `${line} ${word}` : word;
        }
    }
    if (line) lines.push(line);
    return lines;
};

/** A titled box exactly `cols` wide. Body lines must already fit in cols - 4. */
export const box = (title: string, body: Out[], cols: number): Out[] => {
    const inner = cols - 4;
    const shown = [...title].slice(0, Math.max(0, cols - 6)).join("");
    const top: Out = [
        {t: "┌─ ", c: "dim"},
        {t: shown, c: "hi"},
        {t: ` ${"─".repeat(Math.max(0, cols - [...shown].length - 5))}┐`, c: "dim"},
    ];
    const rows = body.map((line): Out => [
        {t: "│ ", c: "dim"},
        ...segs(line),
        {t: " ".repeat(Math.max(0, inner - len(line)))},
        {t: " │", c: "dim"},
    ]);
    return [top, ...rows, tone(`└${"─".repeat(cols - 2)}┘`, "dim")];
};

export const rule = (width: number): Out => tone("─".repeat(width), "dim");

/** Strips the --- frontmatter block from raw MDX. */
export const stripFrontmatter = (raw: string) => raw.replace(/^---\n[\s\S]*?\n---\n?/, "");

const inline = (text: string) =>
    text
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/`([^`]+)`/g, "$1");

/** Turns MDX into plain wrapped lines: headings, bullets, code blocks. JSX components are skipped. */
export const markdown = (raw: string, width: number): Out[] => {
    const out: Out[] = [];
    let paragraph: string[] = [];
    let inCode = false;
    let jsxDepth = 0;
    let inMultiline = false;

    const flush = () => {
        if (paragraph.length) out.push(...wrap(inline(paragraph.join(" ")), width));
        paragraph = [];
    };
    const gap = () => {
        flush();
        if (out.length && out[out.length - 1] !== "") out.push("");
    };

    for (const line of stripFrontmatter(raw).split("\n")) {
        if (line.startsWith("```")) {
            gap();
            inCode = !inCode;
            continue;
        }
        if (inCode) {
            out.push(tone(`  ${line}`.slice(0, width), "dim"));
            continue;
        }
        const trimmed = line.trim();
        if (inMultiline) {
            if (trimmed === "/>") inMultiline = false;
            continue;
        }
        if (trimmed.startsWith("</")) {
            jsxDepth = Math.max(0, jsxDepth - 1);
            continue;
        }
        if (trimmed.startsWith("<")) {
            gap();
            if (trimmed.startsWith("<SpecTable")) out.push(tone("(table, see the web version)", "dim"));
            if (trimmed.endsWith("/>")) continue;
            if (trimmed.endsWith(">")) jsxDepth++;
            else inMultiline = true;
            continue;
        }
        if (jsxDepth > 0) continue;

        const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
        if (heading) {
            gap();
            out.push(tone(inline(heading[2]), "amber"));
            continue;
        }
        const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
        if (bullet) {
            flush();
            wrap(inline(bullet[1]), width - 2).forEach((text, i) => out.push(`${i === 0 ? "• " : "  "}${text}`));
            continue;
        }
        if (!trimmed) {
            gap();
            continue;
        }
        paragraph.push(trimmed);
    }
    flush();
    while (out[out.length - 1] === "") out.pop();
    return out;
};
