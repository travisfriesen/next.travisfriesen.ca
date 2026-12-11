import type {ThemeName} from "@/lib/tiles";

/*
 * 12x12 pixel sprites. Letters pick a palette colour; a capital letter blinks.
 * c cream, g gold, o ochre, t terracotta, r oxblood, v verdigris, n lapis, w white.
 */
const SPRITES: Record<string, string[]> = {
    rocket: [".....cc.....", "....cccc....", "....cggc....", "...cccccc...", "...ccvvcc...", "...ccvvcc...", "...cccccc...", "..rccccccr..", ".rrccccccrr.", ".rr.cccc.rr.", "....OTTO....", ".....GG....."],
    satellite: [".....W......", ".....c......", "....cccc....", "nnnn.cc.nnnn", "nnnnocconnnn", "nnnn.cc.nnnn", "nnnnocconnnn", "nnnn.cc.nnnn", "....cccc....", ".....tt.....", "............", "............"],
    ufo: ["............", "............", "....vvvv....", "...vccccv...", "...vccccv...", "..gggggggg..", ".gggggggggg.", "tttttttttttt", ".oo.oo.oo.o.", ".W..W..W..W.", "............", "............"],
    astronaut: ["....cccc....", "...cccccc...", "...cvvvvc...", "...cvvvvc...", "...cccccc...", "..cccrrccc..", ".cc.cccc.cc.", ".c..cccc..c.", "....cccc....", "....c..c....", "...cc..cc...", "............"],
    planet: ["............", "............", "....oooo....", "..oooogggo..", "..ttoooogg..", "gggggggggggg", "..ttttoooo..", "..rtttttoo..", "....rrrr....", "............", "............", "............"],
    comet: ["............", "..........WW", "........ogWW", "......ttog..", "....rrtt....", "..rrrr......", "rrr.........", "............", "............", "............", "............", "............"],
    visitor: ["...v....v...", "....v..v....", "...vvvvvv...", "..vvcvvcvv..", "..vvvvvvvv..", "...vvrrvv...", "....vvvv....", "...v.vv.v...", "..v......v..", "............", "............", "............"],
    star: ["............", "............", ".....c......", ".....c......", "...ccWcc....", ".....c......", ".....c......", "............", "............", ".........g..", "........gWg.", ".........g.."],
};
const NAMES = ["satellite", "ufo", "astronaut", "planet", "comet", "visitor", "star", "star", "satellite"];

const PALETTE: Record<ThemeName, Record<string, string>> = {
    light: {c: "#5A4A40", g: "#B07A10", o: "#A8650F", t: "#A3462A", r: "#8E2A1F", v: "#4E907E", n: "#324A9A", w: "#1E2D5C"},
    dark: {c: "#F3E6C8", g: "#E9B949", o: "#D99A2B", t: "#C8643B", r: "#8E2A1F", v: "#3E8F7A", n: "#243670", w: "#FFF7E0"},
};

export interface Rect {x: number; y: number; c: string}
export interface Deco {
    name: string; solid: Rect[]; flick: Rect[]; top: string; left: boolean; anim: string; flip: boolean; rocket: boolean;
}

const rng = (seed: number) => {
    let s = seed;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
};

const rects = (name: string, theme: ThemeName) => {
    const P = PALETTE[theme], solid: Rect[] = [], flick: Rect[] = [];
    SPRITES[name]!.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch === ".") return;
        const lo = ch.toLowerCase();
        (ch !== lo ? flick : solid).push({x: x * 4, y: y * 4, c: P[lo]!});
    }));
    return {solid, flick};
};

/** Sprites for the page margins: up to eight slots down the page, with one rocket you can launch. */
export const makeDecos = (seed: number, salt: number, theme: ThemeName): Deco[] => {
    const rnd = rng(seed + salt * 131);
    const slots = [10, 22, 34, 46, 58, 70, 82, 94], out: Deco[] = [];
    const rocketAt = Math.floor(rnd() * slots.length);
    slots.forEach((top, i) => {
        if (rnd() < 0.25 && i !== rocketAt) return;
        const name = i === rocketAt ? "rocket" : NAMES[Math.floor(rnd() * NAMES.length)]!;
        const left = (i + Math.floor(rnd() * 2)) % 2 === 0;
        out.push({
            ...rects(name, theme), name, top: `${(top + (rnd() * 6 - 3)).toFixed(1)}%`, left,
            anim: name === "rocket" ? "" : rnd() < 0.5 ? "bob" : "bob2",
            flip: !left && name !== "rocket" && name !== "visitor", rocket: name === "rocket",
        });
    });
    return out;
};

export interface Patch {left: string; top: string; w: number; h: number; bg: string; mask: number | null}

/** Faint dither patches in the blank margins. */
export const makePatches = (seed: number, salt: number): Patch[] => {
    const rnd = rng(seed * 7 + salt * 977 + 3);
    const cols = ["var(--surf)", "var(--surf2)", "var(--line)", "var(--neb1)", "var(--deep)"];
    return Array.from({length: 9}, (_, i) => {
        const w = 4 + Math.floor(rnd() * 10), h = 3 + Math.floor(rnd() * 8);
        return {
            left: `${(rnd() * 96).toFixed(1)}%`, top: `${(4 + i * 10.5 + rnd() * 6).toFixed(1)}%`, w: w * 16, h: h * 16,
            bg: cols[Math.floor(rnd() * cols.length)]!, mask: rnd() < 0.3 ? null : 2 + Math.floor(rnd() * 7),
        };
    });
};

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const masks = new Map<number, string>();

/** A CSS mask image: 8px cells switched on by a Bayer matrix, so a flat colour fades out in steps. */
export const maskImage = (level: number) => {
    if (!masks.has(level)) {
        const cells: string[] = [];
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
            if ((BAYER[y & 3]![x & 3]! + 0.5) / 16 < level / 10) cells.push(`<rect x='${x * 8}' y='${y * 8}' width='8' height='8'/>`);
        }
        masks.set(level, `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'>${cells.join("")}</svg>`)}")`);
    }
    return masks.get(level)!;
};
