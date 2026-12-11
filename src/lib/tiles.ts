import type {ProjData, Role, WorkData, MapProject} from "@/content/map";

export type ThemeName = "light" | "dark";
export interface Tile {px: number; py: number; c: string}

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

/** Maps a brightness 0..1 onto a ramp of flat colours, using a 4x4 Bayer matrix to pick the step. */
export const dither = (v: number, ramp: string[], x: number, y: number) => {
    const s = Math.max(0, Math.min(1, v)) * (ramp.length - 1);
    const i = Math.floor(s);
    const threshold = (BAYER[y & 3]![x & 3]! + 0.5) / 16;
    return ramp[Math.min(i + (s - i > threshold ? 1 : 0), ramp.length - 1)]!;
};

const line = (x0: number, y0: number, x1: number, y1: number) => {
    const pts: [number, number][] = [];
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (let n = 0; n < 500; n++) {
        pts.push([x0, y0]);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e;
        if (e2 >= dy) { e += dy; x0 += sx; }
        if (e2 <= dx) { e += dx; y0 += sy; }
    }
    return pts;
};

const canvas = () => {
    const m = new Map<string, {x: number; y: number; c: string; l: number}>();
    return {
        put: (x: number, y: number, c: string, l: number) => {
            const k = `${x},${y}`, o = m.get(k);
            if (!o || o.l <= l) m.set(k, {x, y, c, l});
        },
        out: (): Tile[] => Array.from(m.values()).map((t) => ({px: t.x * 16 + 2, py: t.y * 16 + 2, c: t.c})),
    };
};

const RAMP = (t: ThemeName) => t === "light"
    ? ["#4A2E3A", "#6B2F2F", "#A33A2A", "#C8643B", "#D99A2B", "#E9B949", "#F6DE9E", "#FFF1C9"]
    : ["#251E2C", "#3A1620", "#8E2A1F", "#C8643B", "#D99A2B", "#E9B949", "#F3E6C8", "#FFF7E0"];
const GLOW = (t: ThemeName) => t === "light" ? ["#7FB0C8", "#D9B38A", "#E2A04F", "#E9B949", "#F2C95F", "#FFE08A"] : RAMP(t).slice(0, 6);
const SUN = (t: ThemeName) => t === "light" ? ["#8E2A1F", "#D99A2B", "#FFE08A", "#FFF7E0"] : RAMP(t).slice(4);

const byStart = (a: Role, b: Role) =>
    /^\d{4}/.test(a.start) && /^\d{4}/.test(b.start) ? a.start.localeCompare(b.start) : 0;

export interface Box {id: string; name: string; x0: number; x1: number; y0: number; y1: number; lx: number; ly: number}
export interface WorkMap {W: number; H: number; tiles: Tile[]; stars: {r: Role; x: number; y: number}[]; clusters: Box[]}
export interface ProjMap {W: number; H: number; tiles: Tile[]; planets: {p: MapProject; sx: number; sy: number; x: number; y: number}[]; systems: Box[]}

export const buildWork = (d: WorkData, th: ThemeName): WorkMap => {
    const light = th === "light", cv = canvas();
    const stars: WorkMap["stars"] = [], clusters: Box[] = [];
    const offs = [0, -6, -2, -8, -3, -7, -1];
    d.clusters.forEach((c) => {
        const list = d.roles.filter((r) => r.cluster === c.id).sort(byStart);
        const pts = list.map((r, i) => ({r, x: c.at[0] + i * 11, y: c.at[1] + offs[i % offs.length]!}));
        stars.push(...pts);
        for (let i = 0; i + 1 < pts.length; i++) {
            line(pts[i]!.x, pts[i]!.y, pts[i + 1]!.x, pts[i + 1]!.y).slice(2, -2)
                .forEach(([x, y]) => cv.put(x, y, (x + y) % 2 ? (light ? "#F3E6C8" : "#8E2A1F") : "#D99A2B", 2));
        }
        if (!pts.length) return;
        const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
        clusters.push({
            id: c.id, name: c.name,
            x0: Math.min(...xs) - 6, x1: Math.max(...xs) + 6, y0: Math.min(...ys) - 6, y1: Math.max(...ys) + 6,
            lx: (Math.min(...xs) - 1) * 16, ly: (Math.min(...ys) - 6) * 16,
        });
    });
    stars.forEach(({x, y}) => {
        for (let yy = y - 4; yy <= y + 4; yy++) for (let xx = x - 4; xx <= x + 4; xx++) {
            const dd = Math.hypot(xx - x, yy - y);
            if (dd < 4.2) {
                const g = 0.55 * Math.pow(1 - dd / 4.2, 1.6);
                if (g > 0.07) cv.put(xx, yy, dither(g, GLOW(th), xx, yy), 1);
            }
        }
        cv.put(x, y, "#FFF7E0", 3);
        ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).forEach(([a, b]) => cv.put(x + a, y + b, "#F3E6C8", 3));
    });
    return {W: 160, H: 64, tiles: cv.out(), stars, clusters};
};

export const buildProj = (d: ProjData, th: ThemeName): ProjMap => {
    const light = th === "light", cv = canvas(), R = RAMP(th);
    const planets: ProjMap["planets"] = [], systems: Box[] = [];
    const angles = [-2.5, 0.45, -1.0, 2.2, -0.2, 1.4];
    d.systems.forEach((s) => {
        const cx = s.at[0] + 0.5, cy = s.at[1] + 0.5, SR = 4.4;
        const list = d.projects.filter((p) => p.system === s.id).sort((a, b) => a.order - b.order);
        let rmax = 6;
        list.forEach((p, k) => {
            const r = 10 + k * 6.5, ry = r * 0.45, n = Math.round(r * 10), dotEvery = Math.max(3, Math.round(n / (r / 2.2)));
            rmax = r;
            for (let i = 0; i < n; i++) {
                const t = (2 * Math.PI * i) / n;
                cv.put(Math.floor(cx + r * Math.cos(t)), Math.floor(cy + ry * Math.sin(t)),
                    i % dotEvery === 0 ? (light ? "#F2C95F" : "#D99A2B") : (light ? "#C9B8E6" : "#55306F"), 1);
            }
            const a = angles[k % angles.length]!;
            planets.push({p, sx: s.at[0], sy: s.at[1], x: cx + r * Math.cos(a), y: cy + ry * Math.sin(a)});
        });
        for (let y = Math.floor(cy - 10); y <= cy + 10; y++) for (let x = Math.floor(cx - 10); x <= cx + 10; x++) {
            const dd = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
            if (dd < SR) cv.put(x, y, dither(1 - 0.35 * Math.pow(dd / SR, 2) + 0.08 * Math.cos(x * 2.3 + y * 1.7), SUN(th), x, y), 3);
            else if (dd < SR + 4) {
                const g = 0.6 * Math.pow(1 - (dd - SR) / 4, 2);
                if (g > 0.06) cv.put(x, y, dither(g, GLOW(th).slice(0, 5), x, y), 0);
            }
        }
        systems.push({
            id: s.id, name: s.name, x0: cx - rmax - 4, x1: cx + rmax + 4, y0: cy - rmax * 0.45 - 7, y1: cy + rmax * 0.45 + 6,
            lx: (cx - 6) * 16, ly: (cy - rmax * 0.45 - 5) * 16,
        });
    });
    planets.forEach((pl) => {
        const pr = 2.7;
        for (let y = Math.floor(pl.y - 4); y <= pl.y + 4; y++) for (let x = Math.floor(pl.x - 4); x <= pl.x + 4; x++) {
            const nx = (x + 0.5 - pl.x) / pr, ny = (y + 0.5 - pl.y) / pr, q = nx * nx + ny * ny;
            if (q >= 1) continue;
            const nz = Math.sqrt(1 - q), lx = pl.sx - pl.x, ly = pl.sy - pl.y, ln = Math.hypot(lx, ly, 8);
            const lam = Math.max(0, (nx * lx + ny * ly + nz * 8) / ln);
            cv.put(x, y, dither(0.08 + 0.8 * Math.pow(lam, 1.2), R, x, y), 4);
        }
    });
    return {W: 192, H: 80, tiles: cv.out(), planets, systems};
};
